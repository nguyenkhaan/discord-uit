package com.cloudian.backend.modules.document;

import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.DocumentTag;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.DocumentTagRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.TagRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitResponse;

@Service
public class DocumentResubmissionService {

    private static final String DOCUMENT_FOLDER = "documents";
    private static final String DUPLICATE_SLUG_MESSAGE = "Document slug already exists.";
    private static final Pattern SLUG_PATTERN = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    private final StorageService storageService;
    private final MediaRepository mediaRepository;
    private final DocumentRepository documentRepository;
    private final DocumentSubmissionRepository submissionRepository;
    private final UserAccountRepository userAccountRepository;
    private final TagRepository tagRepository;
    private final DocumentTagRepository documentTagRepository;
    private final Set<String> allowedExtensions;
    private final long maxUploadSizeBytes;

    public DocumentResubmissionService(
            StorageService storageService,
            MediaRepository mediaRepository,
            DocumentRepository documentRepository,
            DocumentSubmissionRepository submissionRepository,
            UserAccountRepository userAccountRepository,
            TagRepository tagRepository,
            DocumentTagRepository documentTagRepository,
            @Value("${app.agent.classfication.allowed:pdf,docx,pptx,txt}") String allowedExtensions,
            @Value("${app.storage.max-upload-size-bytes:5242880}") long maxUploadSizeBytes) {
        this.storageService = storageService;
        this.mediaRepository = mediaRepository;
        this.documentRepository = documentRepository;
        this.submissionRepository = submissionRepository;
        this.userAccountRepository = userAccountRepository;
        this.tagRepository = tagRepository;
        this.documentTagRepository = documentTagRepository;
        this.allowedExtensions = parseAllowedExtensions(allowedExtensions);
        this.maxUploadSizeBytes = maxUploadSizeBytes;
    }

    @Transactional
    public DocumentUploadInitResponse init(UUID uploaderUserId, UUID documentId, DocumentUploadInitRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Upload metadata is required.");
        }
        Document document = documentRepository.findByIdForUpdate(documentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        if (document.getUploadedBy() == null || !document.getUploadedBy().getId().equals(uploaderUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot resubmit this document.");
        }
        DocumentSubmission previousSubmission = submissionRepository
                .findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(documentId)
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "This document has no submission to resubmit."));
        if (previousSubmission.getStatus() != DocumentSubmissionStatus.REJECTED
                || document.getVisibilityStatus() == DocumentVisibilityStatus.REMOVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only a rejected document can be resubmitted.");
        }

        String title = normalizeTitle(request.title());
        String description = normalizeDescription(request.description());
        String fileName = safeFileName(request.fileName());
        String extension = extensionOf(fileName);
        validateExtension(extension);
        long sizeBytes = request.sizeBytes() == null ? 0 : request.sizeBytes();
        if (sizeBytes <= 0 || sizeBytes > maxUploadSizeBytes || sizeBytes > Integer.MAX_VALUE) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "The document size must be between 1 byte and " + maxUploadSizeBytes + " bytes.");
        }
        String mimeType = normalizeMimeType(request.mimeType());
        String expectedMimeType = mimeTypeOf(extension);
        if (!expectedMimeType.equals(mimeType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The declared MIME type does not match the file extension.");
        }
        String slug = resolveSlug(document, request.slug());
        String objectKey = DOCUMENT_FOLDER + "/" + UUID.randomUUID() + "." + extension;
        var uploader = userAccountRepository.getReferenceById(uploaderUserId);

        Media media = new Media();
        media.setUploadedBy(uploader);
        media.setFileName(fileName);
        media.setMimeType(mimeType);
        media.setSizeBytes(Math.toIntExact(sizeBytes));
        media.setObjectKey(objectKey);
        media.setUploadObjectKey(objectKey);
        media.setStatus(MediaStatus.QUARANTINED);
        Media savedMedia = mediaRepository.saveAndFlush(media);

        document.setMedia(savedMedia);
        document.setTitle(title);
        document.setDescription(description);
        document.setSlug(slug);
        document.setVisibilityStatus(DocumentVisibilityStatus.HIDDEN);
        document.setRemovedBy(null);
        document.setRemovedAt(null);
        document.setRemovalReason(null);
        documentRepository.saveAndFlush(document);
        if (request.tagSlugs() != null) {
            documentTagRepository.deleteByDocument_Id(documentId);
            documentTagRepository.flush();
            document.getDocumentTags().clear();
            saveTags(document, request.tagSlugs());
        }

        DocumentSubmission submission = new DocumentSubmission();
        submission.setDocument(document);
        submission.setSubmittedBy(uploader);
        submission.setMedia(savedMedia);
        submission.setSubmissionTitle(title);
        submission.setSubmissionDescription(description);
        submission.setSubmissionSlug(slug);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        submission.setSubmittedAt(Instant.now());
        DocumentSubmission savedSubmission = submissionRepository.saveAndFlush(submission);
        return new DocumentUploadInitResponse(
                document.getId(),
                savedSubmission.getId(),
                savedMedia.getId(),
                storageService.presignedPutUrl(objectKey, mimeType),
                storageService.uploadUrlExpiresAt(),
                savedMedia.getFileName(),
                savedMedia.getMimeType(),
                sizeBytes,
                document.getVisibilityStatus(),
                savedMedia.getStatus(),
                savedSubmission.getStatus());
    }

    private void validateExtension(String extension) {
        if (extension == null || !allowedExtensions.contains(extension)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This document extension is not allowed.");
        }
    }

    private String resolveSlug(Document document, String requestedSlug) {
        if (requestedSlug == null || requestedSlug.isBlank()) {
            return document.getSlug();
        }
        String slug = requestedSlug.strip();
        if (!SLUG_PATTERN.matcher(slug).matches()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Slug must contain only lowercase letters, numbers and single hyphens.");
        }
        if (documentRepository.existsBySlugAndIdNot(slug, document.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_SLUG_MESSAGE);
        }
        return slug;
    }

    private void saveTags(Document document, java.util.List<String> slugs) {
        Set<String> normalized = new LinkedHashSet<>();
        for (String slug : slugs) {
            if (slug == null || slug.isBlank()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Tag slug is required.");
            }
            normalized.add(slug.strip());
        }
        var links = normalized.stream()
                .map(slug -> tagRepository.findBySlug(slug)
                        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Tag not found: " + slug)))
                .map(tag -> {
                    DocumentTag link = new DocumentTag();
                    link.setDocument(document);
                    link.setTag(tag);
                    return link;
                })
                .toList();
        if (!links.isEmpty()) {
            documentTagRepository.saveAll(links);
            document.getDocumentTags().addAll(links);
        }
    }

    private static String normalizeTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document title is required.");
        }
        return title.strip();
    }

    private static String normalizeDescription(String description) {
        return description == null || description.isBlank() ? null : description.strip();
    }

    private static String normalizeMimeType(String mimeType) {
        if (mimeType == null || mimeType.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MIME type is required.");
        }
        return mimeType.strip().toLowerCase(Locale.ROOT);
    }

    private static String safeFileName(String originalFileName) {
        if (originalFileName == null || originalFileName.isBlank()) {
            return "";
        }
        String fileName = originalFileName.replace('\\', '/');
        fileName = fileName.substring(fileName.lastIndexOf('/') + 1).strip();
        if (fileName.length() <= 255) {
            return fileName;
        }
        int extensionStart = fileName.lastIndexOf('.');
        return extensionStart <= 0
                ? fileName.substring(0, 255)
                : fileName.substring(0, Math.max(1, 255 - fileName.substring(extensionStart).length()))
                        + fileName.substring(extensionStart);
    }

    private static String extensionOf(String fileName) {
        int dot = fileName.lastIndexOf('.');
        return dot <= 0 || dot == fileName.length() - 1
                ? null
                : fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private static String mimeTypeOf(String extension) {
        return switch (extension) {
            case "pdf" -> "application/pdf";
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "pptx" -> "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "txt" -> "text/plain";
            default -> "application/octet-stream";
        };
    }

    private static Set<String> parseAllowedExtensions(String configuredExtensions) {
        if (configuredExtensions == null || configuredExtensions.isBlank()) {
            return Set.of();
        }
        Set<String> extensions = new LinkedHashSet<>();
        Arrays.stream(configuredExtensions.split(","))
                .map(String::strip)
                .map(extension -> extension.toLowerCase(Locale.ROOT))
                .filter(extension -> !extension.isBlank())
                .forEach(extensions::add);
        return Set.copyOf(extensions);
    }
}
