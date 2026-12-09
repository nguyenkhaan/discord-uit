package com.cloudian.backend.modules.document;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

import com.cloudian.backend.exceptions.StorageObjectNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.modules.document.dto.PublicDocumentResponse;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.services.StorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PublicDocumentService {

    private static final Logger LOGGER = LoggerFactory.getLogger(PublicDocumentService.class);

    private final DocumentRepository documentRepository;
    private final DocumentSubmissionRepository submissionRepository;
    private final StorageService storageService;
    private final PublicDocumentDownloadTokenService downloadTokenService;

    @Transactional(readOnly = true)
    public List<PublicDocumentResponse> search(
            String query,
            String collectionSlug,
            String tagSlug,
            Integer requestedLimit,
            String sort) {
        String normalizedQuery = normalizeFilter(query, 200);
        String normalizedCollection = normalizeFilter(collectionSlug, 255);
        String normalizedTag = normalizeFilter(tagSlug, 255);
        String normalizedSort = sort == null || sort.isBlank() ? "newest" : sort;
        if (!List.of("newest", "name", "downloads").contains(normalizedSort)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid document sort.");
        }
        int resultLimit = requestedLimit == null ? 30 : Math.max(1, Math.min(requestedLimit, 100));
        return documentRepository.searchPublicDocumentIds(
                        normalizedQuery,
                        normalizedCollection,
                        normalizedTag,
                        normalizedSort,
                        resultLimit)
                .stream()
                .map(documentRepository::findById)
                .flatMap(Optional::stream)
                .map(document -> toResponse(document, currentPublicSubmission(document)))
                .filter(Objects::nonNull)
                .toList();
    }

    public List<PublicDocumentResponse> search(String query, String collectionSlug, String tagSlug, Integer requestedLimit) {
        return search(query, collectionSlug, tagSlug, requestedLimit, "newest");
    }

    @Transactional(readOnly = true)
    public PublicDocumentResponse get(String slug) {
        Document document = documentRepository.findBySlug(slug)
                .orElseThrow(PublicDocumentService::notFound);
        DocumentSubmission submission = currentPublicSubmission(document);
        if (submission == null) {
            throw notFound();
        }
        return toResponse(document, submission);
    }

    @Transactional(readOnly = true)
    public PublicDocumentDownloadTokenService.IssuedToken issueDownloadToken(String slug) {
        return issueToken(slug, PublicDocumentDownloadTokenService.Purpose.DOWNLOAD);
    }

    @Transactional(readOnly = true)
    public PublicDocumentDownloadTokenService.IssuedToken issueToken(
            String slug, PublicDocumentDownloadTokenService.Purpose purpose) {
        Document document = documentRepository.findBySlug(slug)
                .orElseThrow(PublicDocumentService::notFound);
        if (currentPublicSubmission(document) == null) {
            throw notFound();
        }
        return downloadTokenService.issue(document.getId(), purpose);
    }

    @Transactional
    public PublicDownloadContent openDownload(String token) {
        return openContent(token, PublicDocumentDownloadTokenService.Purpose.DOWNLOAD);
    }

    @Transactional(readOnly = true)
    public PublicDownloadContent openPreview(String token) {
        return openContent(token, PublicDocumentDownloadTokenService.Purpose.PREVIEW);
    }

    private PublicDownloadContent openContent(String token, PublicDocumentDownloadTokenService.Purpose expectedPurpose) {
        var verified = downloadTokenService.verifyToken(token);
        if (verified.purpose() != expectedPurpose) {
            throw notFound();
        }
        UUID documentId = verified.documentId();
        Document document = documentRepository.findById(documentId)
                .orElseThrow(PublicDocumentService::notFound);
        DocumentSubmission submission = currentPublicSubmission(document);
        if (submission == null) {
            throw notFound();
        }
        Media media = submission.getMedia();
        InputStream stream;
        try {
            stream = storageService.openObject(media.getObjectKey());
        } catch (StorageObjectNotFoundException exception) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Tệp của tài liệu này không còn trên máy chủ.");
        }
        closeOnRollback(stream);
        if (expectedPurpose == PublicDocumentDownloadTokenService.Purpose.DOWNLOAD) {
            documentRepository.incrementDownloadCount(documentId);
        }
        return new PublicDownloadContent(
                stream,
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes());
    }

    /**
     * The controller only closes the stream once it starts writing the response. If counting the
     * download or the commit fails, that never happens and the storage connection would stay open.
     */
    private static void closeOnRollback(InputStream stream) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_COMMITTED) {
                    return;
                }
                try {
                    stream.close();
                } catch (IOException exception) {
                    LOGGER.warn("Could not close the document stream after a rollback.", exception);
                }
            }
        });
    }

    private DocumentSubmission currentPublicSubmission(Document document) {
        if (document.getVisibilityStatus() != DocumentVisibilityStatus.PUBLIC) {
            return null;
        }
        DocumentSubmission submission = submissionRepository
                .findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(document.getId())
                .orElse(null);
        if (submission == null
                || submission.getStatus() != DocumentSubmissionStatus.APPROVED
                || submission.getMedia().getStatus() != MediaStatus.READY) {
            return null;
        }
        return submission;
    }

    private PublicDocumentResponse toResponse(Document document, DocumentSubmission submission) {
        if (submission == null) {
            return null;
        }
        Media media = submission.getMedia();
        return new PublicDocumentResponse(
                document.getId(),
                document.getTitle(),
                document.getDescription(),
                document.getSlug(),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes(),
                document.getDocumentCollections().stream()
                        .map(link -> link.getCollection().getSlug())
                        .sorted()
                        .toList(),
                document.getDocumentTags().stream()
                        .map(link -> link.getTag().getSlug())
                        .sorted()
                        .toList(),
                submission.getReviewedAt(), media.getPageCount(), document.getDownloadCount(),
                document.getUploadedBy() == null ? null : document.getUploadedBy().getFullName());
    }

    private static String normalizeFilter(String value, int maxLength) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.strip();
        if (normalized.length() > maxLength) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A document search filter is too long.");
        }
        return normalized;
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Public document not found.");
    }

    public record PublicDownloadContent(InputStream stream, String fileName, String mimeType, Integer sizeBytes) {
    }
}
