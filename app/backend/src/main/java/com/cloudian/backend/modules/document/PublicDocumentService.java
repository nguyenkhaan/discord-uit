package com.cloudian.backend.modules.document;

import java.io.InputStream;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    private final DocumentRepository documentRepository;
    private final DocumentSubmissionRepository submissionRepository;
    private final StorageService storageService;
    private final PublicDocumentDownloadTokenService downloadTokenService;

    @Transactional(readOnly = true)
    public List<PublicDocumentResponse> search(
            String query,
            String collectionSlug,
            String tagSlug,
            Integer requestedLimit) {
        String normalizedQuery = normalizeFilter(query, 200);
        String normalizedCollection = normalizeFilter(collectionSlug, 255);
        String normalizedTag = normalizeFilter(tagSlug, 255);
        int resultLimit = requestedLimit == null ? 30 : Math.max(1, Math.min(requestedLimit, 100));
        return documentRepository.searchPublicDocumentIds(
                        normalizedQuery,
                        normalizedCollection,
                        normalizedTag,
                        resultLimit)
                .stream()
                .map(documentRepository::findById)
                .flatMap(Optional::stream)
                .map(document -> toResponse(document, currentPublicSubmission(document)))
                .filter(Objects::nonNull)
                .toList();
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
        Document document = documentRepository.findBySlug(slug)
                .orElseThrow(PublicDocumentService::notFound);
        if (currentPublicSubmission(document) == null) {
            throw notFound();
        }
        return downloadTokenService.issue(document.getId());
    }

    @Transactional(readOnly = true)
    public PublicDownloadContent openDownload(String token) {
        UUID documentId = downloadTokenService.verify(token);
        Document document = documentRepository.findById(documentId)
                .orElseThrow(PublicDocumentService::notFound);
        DocumentSubmission submission = currentPublicSubmission(document);
        if (submission == null) {
            throw notFound();
        }
        Media media = submission.getMedia();
        return new PublicDownloadContent(
                storageService.openObject(media.getObjectKey()),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes());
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
                submission.getReviewedAt());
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
