package com.cloudian.backend.modules.document;

import java.io.IOException;
import java.io.InputStream;
import java.text.Normalizer;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Collections;
import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.exceptions.StorageObjectNotFoundException;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.Collection;
import com.cloudian.backend.models.DocumentCollection;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.DocumentTag;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.models.Tag;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.models.ids.DocumentCollectionId;
import com.cloudian.backend.modules.document.dto.AdminDocumentReviewQueueResponse;
import com.cloudian.backend.modules.document.dto.AdminDocumentStatusCountsResponse;
import com.cloudian.backend.modules.document.dto.AdminDocumentSubmissionPageResponse;
import com.cloudian.backend.modules.document.dto.DocumentAdminStatus;
import com.cloudian.backend.modules.document.dto.DocumentAdminUpdateRequest;
import com.cloudian.backend.modules.document.dto.DocumentPreviewResponse;
import com.cloudian.backend.modules.document.dto.DocumentRemovalRequest;
import com.cloudian.backend.modules.document.dto.DocumentReviewDecision;
import com.cloudian.backend.modules.document.dto.DocumentReviewRequest;
import com.cloudian.backend.modules.document.dto.DocumentSubmissionResponse;
import com.cloudian.backend.modules.document.dto.DocumentTaxonomyResponse;
import com.cloudian.backend.modules.document.dto.DocumentTaxonomyUpdateRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitResponse;
import com.cloudian.backend.modules.document.dto.DocumentUploadResponse;
import com.cloudian.backend.modules.document.dto.UploadDocumentRequest;
import com.cloudian.backend.modules.document.messaging.ClassificationEventWriter;
import com.cloudian.backend.repositories.DocumentTagRepository;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.AgentClassificationRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.CollectionRepository;
import com.cloudian.backend.repositories.DocumentCollectionRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.TagRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.services.StorageService.StorageObjectMetadata;
import com.cloudian.backend.modules.notification.NotificationService;

@Service
public class DocumentService {

    private static final int MAX_ADMIN_PAGE_SIZE = 100;
    private static final String DOCUMENT_FOLDER = "documents";
    private static final String EMPTY_FILE_MESSAGE = "Please choose a document.";
    private static final String INVALID_TITLE_MESSAGE = "Document title is required.";
    private static final String INVALID_EXTENSION_MESSAGE = "This document extension is not allowed.";
    private static final String INVALID_SLUG_MESSAGE =
            "Slug must contain only lowercase letters, numbers and single hyphens.";
    private static final String DUPLICATE_SLUG_MESSAGE = "Document slug already exists.";
    private static final String FILE_READ_MESSAGE = "Could not read the uploaded document.";
    private static final Pattern SLUG_PATTERN = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    private final StorageService storageService;
    private final MediaRepository mediaRepository;
    private final DocumentRepository documentRepository;
    private final CollectionRepository collectionRepository;
    private final DocumentCollectionRepository documentCollectionRepository;
    private final DocumentSubmissionRepository submissionRepository;
    private final UserAccountRepository userAccountRepository;
    private final TagRepository tagRepository;
    private final DocumentTagRepository documentTagRepository;
    private final ClassificationEventWriter classificationEventWriter;
    private final NotificationService notificationService;
    private final AuditLogRepository auditLogRepository;
    private final AgentClassificationRepository agentClassificationRepository;
    private final Set<String> allowedExtensions;
    private final long maxUploadSizeBytes;

    public DocumentService(
            StorageService storageService,
            MediaRepository mediaRepository,
            DocumentRepository documentRepository,
            CollectionRepository collectionRepository,
            DocumentCollectionRepository documentCollectionRepository,
            DocumentSubmissionRepository submissionRepository,
            UserAccountRepository userAccountRepository,
            TagRepository tagRepository,
            DocumentTagRepository documentTagRepository,
            ClassificationEventWriter classificationEventWriter,
            NotificationService notificationService,
            AuditLogRepository auditLogRepository,
            AgentClassificationRepository agentClassificationRepository,
            @Value("${app.agent.classfication.allowed:pdf,docx,pptx,txt}") String allowedExtensions,
            @Value("${app.storage.max-upload-size-bytes:5242880}") long maxUploadSizeBytes) {
        this.storageService = storageService;
        this.mediaRepository = mediaRepository;
        this.documentRepository = documentRepository;
        this.collectionRepository = collectionRepository;
        this.documentCollectionRepository = documentCollectionRepository;
        this.submissionRepository = submissionRepository;
        this.userAccountRepository = userAccountRepository;
        this.tagRepository = tagRepository;
        this.documentTagRepository = documentTagRepository;
        this.classificationEventWriter = classificationEventWriter;
        this.notificationService = notificationService;
        this.auditLogRepository = auditLogRepository;
        this.agentClassificationRepository = agentClassificationRepository;
        this.allowedExtensions = parseAllowedExtensions(allowedExtensions);
        this.maxUploadSizeBytes = maxUploadSizeBytes;
}
    @Transactional
    public DocumentUploadInitResponse initUpload(UUID uploaderUserId, DocumentUploadInitRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Upload metadata is required.");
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

        String declaredMimeType = normalizeMimeType(request.mimeType());
        String expectedMimeType = mimeTypeOf(extension);
        if (!expectedMimeType.equals(declaredMimeType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The declared MIME type does not match the file extension.");
        }

        String slug = resolveSlug(title, request.slug());
        String objectKey = DOCUMENT_FOLDER + "/" + UUID.randomUUID() + "." + extension;
        var uploader = userAccountRepository.getReferenceById(uploaderUserId);

        Media media = new Media();
        media.setUploadedBy(uploader);
        media.setFileName(fileName);
        media.setMimeType(declaredMimeType);
        media.setSizeBytes(Math.toIntExact(sizeBytes));
        media.setObjectKey(objectKey);
        media.setUploadObjectKey(objectKey);
        media.setStatus(MediaStatus.QUARANTINED);
        Media savedMedia = mediaRepository.saveAndFlush(media);

        Document document = new Document();
        document.setUploadedBy(uploader);
        document.setMedia(savedMedia);
        document.setTitle(title);
        document.setDescription(description);
        document.setSlug(slug);
        document.setVisibilityStatus(DocumentVisibilityStatus.HIDDEN);
        Document savedDocument;
        try {
            savedDocument = documentRepository.saveAndFlush(document);
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_SLUG_MESSAGE);
        }

        saveTags(savedDocument, request.tagSlugs());

        DocumentSubmission submission = new DocumentSubmission();
        submission.setDocument(savedDocument);
        submission.setSubmittedBy(uploader);
        submission.setMedia(savedMedia);
        submission.setSubmissionTitle(title);
        submission.setSubmissionDescription(description);
        submission.setSubmissionSlug(slug);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        submission.setSubmittedAt(Instant.now());
        DocumentSubmission savedSubmission = submissionRepository.saveAndFlush(submission);

        String uploadUrl = storageService.presignedPutUrl(objectKey, declaredMimeType);
        return new DocumentUploadInitResponse(
                savedDocument.getId(),
                savedSubmission.getId(),
                savedMedia.getId(),
                uploadUrl,
                storageService.uploadUrlExpiresAt(),
                savedMedia.getFileName(),
                savedMedia.getMimeType(),
                sizeBytes,
                savedDocument.getVisibilityStatus(),
                savedMedia.getStatus(),
                savedSubmission.getStatus());
    }

    @Transactional
    public DocumentUploadResponse completeUpload(UUID uploaderUserId, UUID submissionId) {
        DocumentSubmission submission = findSubmission(submissionId);
        if (submission.getSubmittedBy() != null
                && !submission.getSubmittedBy().getId().equals(uploaderUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot complete this document upload.");
        }

        if (submission.getStatus() != DocumentSubmissionStatus.PENDING_PROCESSING) {
            return toUploadResponse(submission);
        }

        Media media = submission.getMedia();
        if (media.getStatus() == MediaStatus.READY) {
            classificationEventWriter.enqueue(submission);
            return toUploadResponse(submission);
        }
        if (media.getStatus() != MediaStatus.QUARANTINED) {
            throw new ApiException(HttpStatus.CONFLICT, "The document scan is not ready for completion.");
        }
        StorageObjectMetadata metadata;
        try {
            metadata = storageService.statObject(media.getObjectKey());
        } catch (StorageObjectNotFoundException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The uploaded object was not found in storage.");
        } catch (StorageException exception) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Storage is temporarily unavailable. Please retry upload completion.");
        }

        DocumentUploadIntegrityValidator.findMetadataFailure(media, metadata)
                .ifPresent(reason -> {
                    throw new ApiException(HttpStatus.BAD_REQUEST, reason);
                });

        if (mediaRepository.transitionIfStatus(
                media.getId(), MediaStatus.QUARANTINED, MediaStatus.SCANNING, metadata.etag()) == 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "The upload state changed during verification. Refresh the submission and try again.");
        }
        media.setVerifiedEtag(metadata.etag());
        media.setStatus(MediaStatus.SCANNING);
        mediaRepository.saveAndFlush(media);
        submissionRepository.saveAndFlush(submission);
        return toUploadResponse(submission);
    }

    @Transactional
    public DocumentTaxonomyResponse updateTaxonomy(
            UUID documentId,
            DocumentTaxonomyUpdateRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document taxonomy is required.");
        }

        Document document = documentRepository.findByIdForUpdate(documentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        List<String> collectionSlugs = normalizeTaxonomySlugs(request.collectionSlugs(), "Collection");
        List<String> tagSlugs = normalizeTaxonomySlugs(request.tagSlugs(), "Tag");
        List<Collection> collections = collectionSlugs.stream()
                .map(slug -> collectionRepository.findBySlug(slug)
                        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Collection not found: " + slug)))
                .toList();
        List<Tag> tags = tagSlugs.stream()
                .map(slug -> tagRepository.findBySlug(slug)
                        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Tag not found: " + slug)))
                .toList();

        documentCollectionRepository.deleteByDocument_Id(documentId);
        documentCollectionRepository.flush();
        documentTagRepository.deleteByDocument_Id(documentId);
        documentTagRepository.flush();
        document.getDocumentCollections().clear();
        document.getDocumentTags().clear();

        List<DocumentCollection> collectionLinks = collections.stream()
                .map(collection -> documentCollection(document, collection))
                .toList();
        List<DocumentTag> tagLinks = tags.stream()
                .map(tag -> documentTag(document, tag))
                .toList();
        if (!collectionLinks.isEmpty()) {
            documentCollectionRepository.saveAll(collectionLinks);
            document.getDocumentCollections().addAll(collectionLinks);
        }
        if (!tagLinks.isEmpty()) {
            documentTagRepository.saveAll(tagLinks);
            document.getDocumentTags().addAll(tagLinks);
        }

        return new DocumentTaxonomyResponse(
                documentId,
                collections.stream().map(Collection::getSlug).sorted().toList(),
                tags.stream().map(Tag::getSlug).sorted().toList());
    }

    @Transactional
    public DocumentUploadResponse review(UUID reviewerUserId, UUID submissionId, DocumentReviewRequest request) {
        if (request == null || request.decision() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A review decision is required.");
        }
        DocumentSubmission submission = submissionRepository.findByIdForUpdate(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document submission not found."));
        DocumentReviewDecision decision = request.decision();
        if (submission.getStatus() != DocumentSubmissionStatus.PENDING_REVIEW) {
            throw new ApiException(HttpStatus.CONFLICT, "Only a document awaiting review can be decided.");
        }
        if (decision == DocumentReviewDecision.REJECTED
                && (request.rejectionReason() == null || request.rejectionReason().isBlank())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A rejection reason is required.");
        }
        if (submission.getMedia().getStatus() != MediaStatus.READY) {
            throw new ApiException(HttpStatus.CONFLICT, "The document is not ready for review.");
        }

        Document document = submission.getDocument();
        if (decision == DocumentReviewDecision.APPROVED && document.getDocumentCollections().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Assign at least one collection before approval.");
        }
        Instant reviewedAt = Instant.now();
        document.setVisibilityStatus(decision == DocumentReviewDecision.APPROVED
                ? DocumentVisibilityStatus.PUBLIC
                : DocumentVisibilityStatus.HIDDEN);
        submission.setStatus(decision == DocumentReviewDecision.APPROVED
                ? DocumentSubmissionStatus.APPROVED
                : DocumentSubmissionStatus.REJECTED);
        submission.setRejectionReason(decision == DocumentReviewDecision.REJECTED
                ? request.rejectionReason().strip()
                : null);
        submission.setPurgeAt(decision == DocumentReviewDecision.REJECTED
                ? reviewedAt.plus(Duration.ofDays(90))
                : null);
        submission.setReviewedBy(userAccountRepository.getReferenceById(reviewerUserId));
        submission.setReviewedAt(reviewedAt);
        documentRepository.saveAndFlush(document);
        submissionRepository.saveAndFlush(submission);
        recordAudit(
                reviewerUserId,
                decision == DocumentReviewDecision.APPROVED ? "DOCUMENT_APPROVED" : "DOCUMENT_REJECTED",
                "DOCUMENT_SUBMISSION",
                submissionId,
                "Review document submission");
        if (decision == DocumentReviewDecision.REJECTED && submission.getSubmittedBy() != null) {
            notificationService.createDocumentRejectedNotification(
                    userAccountRepository.getReferenceById(reviewerUserId),
                    submission.getSubmittedBy(),
                    submissionId,
                    document.getTitle(),
                    submission.getRejectionReason());
        }
        return toUploadResponse(submission);
    }

    @Transactional(readOnly = true)
    public List<DocumentSubmissionResponse> listMySubmissions(UUID userId) {
        return submissionRepository.findBySubmittedBy_IdOrderBySubmittedAtDesc(userId).stream()
                .map(this::toSubmissionResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminDocumentSubmissionPageResponse listAdminSubmissions(
            String tab, String rawQuery, String collection, String tag, String sort, int page, int size) {
        AdminListTab filter = AdminListTab.parse(tab);
        Sort.Direction direction = "oldest".equals(sort) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Page<DocumentSubmission> result = submissionRepository.searchAdminSubmissions(
                filter.status(),
                filter.scope(),
                rawQuery == null ? "" : rawQuery.trim(),
                collection == null ? "" : collection.trim(),
                tag == null ? "" : tag.trim(),
                PageRequest.of(
                        Math.max(0, page),
                        Math.min(Math.max(1, size), MAX_ADMIN_PAGE_SIZE),
                        Sort.by(direction, "submittedAt", "id")));
        List<DocumentSubmission> submissions = result.getContent();
        Map<UUID, List<String>> suggestions = loadLatestSuggestions(
                submissions.stream().map(DocumentSubmission::getId).toList());
        List<DocumentSubmissionResponse> items = submissions.stream()
                .map(submission -> withPublicTitle(toSubmissionResponse(submission),
                        suggestions.getOrDefault(submission.getId(), List.of()),
                        submission.getDocument().getTitle()))
                .toList();
        return new AdminDocumentSubmissionPageResponse(
                items, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public AdminDocumentStatusCountsResponse adminSubmissionStatusCounts() {
        Map<DocumentSubmissionStatus, Long> active = new EnumMap<>(DocumentSubmissionStatus.class);
        submissionRepository.countByStatusExcludingVisibility(DocumentVisibilityStatus.REMOVED)
                .forEach(count -> active.put(count.getStatus(), count.getTotal()));
        return new AdminDocumentStatusCountsResponse(
                submissionRepository.count(),
                active.getOrDefault(DocumentSubmissionStatus.PENDING_PROCESSING, 0L),
                active.getOrDefault(DocumentSubmissionStatus.PENDING_REVIEW, 0L),
                active.getOrDefault(DocumentSubmissionStatus.APPROVED, 0L),
                active.getOrDefault(DocumentSubmissionStatus.REJECTED, 0L),
                submissionRepository.countByDocument_VisibilityStatus(DocumentVisibilityStatus.REMOVED));
    }

    /** Review links may carry a submission id or a document id; a document id opens its latest submission. */
    @Transactional(readOnly = true)
    public DocumentSubmissionResponse getAdminSubmission(UUID id) {
        DocumentSubmission submission = submissionRepository.findById(id)
                .or(() -> submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(id))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document submission not found."));
        return withPublicTitle(toSubmissionResponse(submission),
                loadLatestSuggestions(List.of(submission.getId())).getOrDefault(submission.getId(), List.of()),
                submission.getDocument().getTitle());
    }

    @Transactional(readOnly = true)
    public AdminDocumentReviewQueueResponse adminReviewQueue(UUID submissionId) {
        List<UUID> queue = submissionRepository.findReviewQueueIds(DocumentVisibilityStatus.REMOVED);
        int index = queue.indexOf(submissionId);
        if (index < 0) {
            return new AdminDocumentReviewQueueResponse(null, queue.size(), null, queue.isEmpty() ? null : queue.get(0));
        }
        return new AdminDocumentReviewQueueResponse(
                index + 1,
                queue.size(),
                index > 0 ? queue.get(index - 1) : null,
                index + 1 < queue.size() ? queue.get(index + 1) : null);
    }

    private Map<UUID, List<String>> loadLatestSuggestions(List<UUID> submissionIds) {
        Map<UUID, List<String>> suggestions = new HashMap<>();
        if (submissionIds.isEmpty()) return suggestions;
        agentClassificationRepository.findLatestSuggestionsForSubmissions(submissionIds).forEach(classification ->
                suggestions.putIfAbsent(classification.getDocumentSubmission().getId(),
                        classification.getCollectionSuggestions().stream()
                                .map(item -> item.getCollection().getName()).sorted().toList()));
        return suggestions;
    }

    /** Admin list tabs: a removed document only appears under REMOVED, never under its review status. */
    private record AdminListTab(DocumentSubmissionStatus status, String scope) {
        static AdminListTab parse(String tab) {
            String value = tab == null || tab.isBlank() ? "ALL" : tab.trim();
            return switch (value) {
                case "ALL" -> new AdminListTab(null, "ANY");
                case "REMOVED" -> new AdminListTab(null, "REMOVED");
                default -> {
                    try {
                        yield new AdminListTab(DocumentSubmissionStatus.valueOf(value), "ACTIVE");
                    } catch (IllegalArgumentException exception) {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown document status filter.");
                    }
                }
            };
        }
    }

    /** Admin views show the current public title, which an admin may have renamed after submission. */
    private DocumentSubmissionResponse withPublicTitle(
            DocumentSubmissionResponse response, List<String> suggestions, String publicTitle) {
        return new DocumentSubmissionResponse(response.documentId(), response.submissionId(), publicTitle,
                response.description(), response.slug(), response.fileName(), response.mimeType(), response.sizeBytes(),
                response.collectionSlugs(), response.tagSlugs(), response.submittedBy(), response.visibilityStatus(),
                response.mediaStatus(), response.submissionStatus(), response.submittedAt(), response.reviewedAt(),
                response.rejectionReason(), response.removalReason(), response.pageCount(), suggestions);
    }

    @Transactional
    public DocumentPreviewResponse previewSubmission(UUID adminUserId, UUID submissionId) {
        DocumentSubmission submission = findSubmission(submissionId);
        String url = storageService.presignedGetUrl(submission.getMedia().getObjectKey());
        Media media = submission.getMedia();
        recordAudit(adminUserId, "DOCUMENT_PREVIEWED", "DOCUMENT", submission.getDocument().getId(),
                "Review document submission");
        return new DocumentPreviewResponse(
                submission.getDocument().getId(),
                submission.getId(),
                submission.getDocument().getTitle(),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes(),
                submission.getStatus(),
                url,
                url);
    }

    @Transactional
    public void remove(UUID adminUserId, UUID documentId, DocumentRemovalRequest request) {
        if (request == null || request.reason() == null || request.reason().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A removal reason is required.");
        }
        Document document = documentRepository.findByIdForUpdate(documentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        if (document.getVisibilityStatus() != DocumentVisibilityStatus.PUBLIC) {
            throw new ApiException(HttpStatus.CONFLICT, "Only a public document can be removed.");
        }

        Instant removedAt = Instant.now();
        document.setVisibilityStatus(DocumentVisibilityStatus.REMOVED);
        document.setRemovedBy(userAccountRepository.getReferenceById(adminUserId));
        document.setRemovedAt(removedAt);
        document.setRemovalReason(request.reason().strip());
        documentRepository.saveAndFlush(document);
        recordAudit(adminUserId, "DOCUMENT_REMOVED", "DOCUMENT", documentId, "Remove public document");
    }

    @Transactional
    public DocumentSubmissionResponse updateSubmission(
            UUID adminUserId,
            UUID submissionId,
            DocumentAdminUpdateRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document changes are required.");
        }
        boolean changesTaxonomy = request.collectionSlugs() != null || request.tagSlugs() != null;
        if (changesTaxonomy && (request.collectionSlugs() == null || request.tagSlugs() == null)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Collections and tags must be updated together.");
        }
        boolean changesTitle = request.title() != null;
        if (changesTitle && request.title().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document title must not be blank.");
        }
        if (!changesTaxonomy && !changesTitle && request.status() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No document changes were provided.");
        }
        if (request.status() != null && (request.reason() == null || request.reason().isBlank())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A reason for the status change is required.");
        }
        DocumentSubmission submission = submissionRepository.findByIdForUpdate(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document submission not found."));
        Document document = documentRepository.findByIdForUpdate(submission.getDocument().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));

        if (changesTitle && !request.title().strip().equals(document.getTitle())) {
            // Only the public title changes; the stored object key and submission snapshot stay as they are.
            document.setTitle(request.title().strip());
            documentRepository.saveAndFlush(document);
            recordAudit(adminUserId, "DOCUMENT_TITLE_UPDATED", "DOCUMENT", document.getId(),
                    "Update public document title");
        }
        if (changesTaxonomy) {
            updateTaxonomy(document.getId(),
                    new DocumentTaxonomyUpdateRequest(request.collectionSlugs(), request.tagSlugs()));
        }
        if (request.status() != null) {
            changeStatus(adminUserId, submission, document, request.status(), request.reason().strip());
        }
        // Checked after both changes so admins can assign collections and approve in one save.
        if (document.getVisibilityStatus() == DocumentVisibilityStatus.PUBLIC
                && document.getDocumentCollections().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A public document needs at least one collection.");
        }
        return withPublicTitle(toSubmissionResponse(submission), List.of(), document.getTitle());
    }

    private void changeStatus(
            UUID adminUserId,
            DocumentSubmission submission,
            Document document,
            DocumentAdminStatus target,
            String reason) {
        UUID submissionId = submission.getId();
        UUID latestSubmissionId = submissionRepository
                .findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(document.getId())
                .map(DocumentSubmission::getId)
                .orElse(submissionId);
        if (!latestSubmissionId.equals(submissionId)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Only the latest submission of a document can change status.");
        }

        String previousLabel = adminStatusLabel(submission, document);
        if (isCurrentAdminStatus(submission, document, target)) {
            throw new ApiException(HttpStatus.CONFLICT, "The document already has this status.");
        }
        if ((target == DocumentAdminStatus.APPROVED || target == DocumentAdminStatus.PENDING_REVIEW)
                && submission.getMedia().getStatus() != MediaStatus.READY) {
            throw new ApiException(HttpStatus.CONFLICT, "The document file has not passed verification yet.");
        }
        if (target == DocumentAdminStatus.APPROVED && document.getDocumentCollections().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Assign at least one collection before approval.");
        }

        Instant changedAt = Instant.now();
        UserAccount admin = userAccountRepository.getReferenceById(adminUserId);
        if (target == DocumentAdminStatus.REMOVED) {
            document.setVisibilityStatus(DocumentVisibilityStatus.REMOVED);
            document.setRemovedBy(admin);
            document.setRemovedAt(changedAt);
            document.setRemovalReason(reason);
        } else {
            applyReviewStatus(submission, document, target, reason, changedAt);
            submission.setReviewedBy(admin);
            submission.setReviewedAt(changedAt);
        }
        documentRepository.saveAndFlush(document);
        submissionRepository.saveAndFlush(submission);
        recordAudit(adminUserId, "DOCUMENT_STATUS_CHANGED", "DOCUMENT_SUBMISSION", submissionId,
                "Change document status to " + target.name());

        if (submission.getSubmittedBy() != null) {
            notificationService.createDocumentStatusChangedNotification(
                    admin,
                    submission.getSubmittedBy(),
                    submissionId,
                    document.getTitle(),
                    previousLabel,
                    adminStatusLabel(submission, document),
                    target == DocumentAdminStatus.REJECTED,
                    reason);
        }
    }

    private static void applyReviewStatus(
            DocumentSubmission submission,
            Document document,
            DocumentAdminStatus target,
            String reason,
            Instant changedAt) {
        document.setVisibilityStatus(target == DocumentAdminStatus.APPROVED
                ? DocumentVisibilityStatus.PUBLIC
                : DocumentVisibilityStatus.HIDDEN);
        document.setRemovedBy(null);
        document.setRemovedAt(null);
        document.setRemovalReason(null);
        submission.setStatus(switch (target) {
            case APPROVED -> DocumentSubmissionStatus.APPROVED;
            case REJECTED -> DocumentSubmissionStatus.REJECTED;
            default -> DocumentSubmissionStatus.PENDING_REVIEW;
        });
        submission.setRejectionReason(target == DocumentAdminStatus.REJECTED ? reason : null);
        submission.setPurgeAt(target == DocumentAdminStatus.REJECTED
                ? changedAt.plus(Duration.ofDays(90))
                : null);
    }

    private static boolean isCurrentAdminStatus(
            DocumentSubmission submission,
            Document document,
            DocumentAdminStatus target) {
        if (document.getVisibilityStatus() == DocumentVisibilityStatus.REMOVED) {
            return target == DocumentAdminStatus.REMOVED;
        }
        return switch (target) {
            case APPROVED -> submission.getStatus() == DocumentSubmissionStatus.APPROVED
                    && document.getVisibilityStatus() == DocumentVisibilityStatus.PUBLIC;
            case REJECTED -> submission.getStatus() == DocumentSubmissionStatus.REJECTED;
            case PENDING_REVIEW -> submission.getStatus() == DocumentSubmissionStatus.PENDING_REVIEW;
            case REMOVED -> false;
        };
    }

    private static String adminStatusLabel(DocumentSubmission submission, Document document) {
        if (document.getVisibilityStatus() == DocumentVisibilityStatus.REMOVED) {
            return "Đã gỡ khỏi thư viện";
        }
        return switch (submission.getStatus()) {
            case PENDING_PROCESSING -> "Đang xử lý";
            case PENDING_REVIEW -> "Chờ duyệt";
            case APPROVED -> "Đã duyệt và công khai";
            case REJECTED -> "Bị từ chối";
        };
    }

    private void recordAudit(
            UUID adminUserId,
            String action,
            String targetType,
            UUID targetId,
            String purpose) {
        Instant occurredAt = Instant.now();
        AuditLog audit = new AuditLog();
        audit.setActorAdmin(userAccountRepository.getReferenceById(adminUserId));
        audit.setAction(action);
        audit.setTargetType(targetType);
        audit.setTargetId(targetId);
        audit.setPurpose(purpose);
        audit.setOccurredAt(occurredAt);
        audit.setRetainUntil(occurredAt.plus(Duration.ofDays(365)));
        auditLogRepository.save(audit);
    }

    private DocumentSubmission findSubmission(UUID submissionId) {
        return submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document submission not found."));
    }

    private DocumentUploadResponse toUploadResponse(DocumentSubmission submission) {
        Document document = submission.getDocument();
        Media media = submission.getMedia();
        return new DocumentUploadResponse(
                document.getId(),
                submission.getId(),
                media.getId(),
                submission.getSubmissionTitle(),
                submission.getSubmissionSlug(),
                submission.getSubmissionDescription(),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes(),
                document.getVisibilityStatus(),
                media.getStatus(),
                submission.getStatus(),
                submission.getSubmittedAt());
    }

    private DocumentSubmissionResponse toSubmissionResponse(DocumentSubmission submission) {
        Document document = submission.getDocument();
        Media media = submission.getMedia();
        return new DocumentSubmissionResponse(
                document.getId(),
                submission.getId(),
                submission.getSubmissionTitle(),
                submission.getSubmissionDescription(),
                submission.getSubmissionSlug(),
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
                submission.getSubmittedBy() == null ? null : submission.getSubmittedBy().getFullName(),
                document.getVisibilityStatus(),
                media.getStatus(),
                submission.getStatus(),
                submission.getSubmittedAt(),
                submission.getReviewedAt(),
                submission.getRejectionReason(),
                document.getRemovalReason(),
                media.getPageCount());
    }

    private void saveTags(Document document, List<String> tagSlugs) {
        if (tagSlugs == null || tagSlugs.isEmpty()) {
            return;
        }
        List<DocumentTag> links = new LinkedHashSet<>(tagSlugs).stream()
                .map(String::strip)
                .filter(slug -> !slug.isBlank())
                .map(slug -> tagRepository.findBySlug(slug)
                        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Tag not found: " + slug)))
                .map(tag -> documentTag(document, tag))
                .toList();
        documentTagRepository.saveAll(links);
    }

    private static DocumentTag documentTag(Document document, Tag tag) {
        DocumentTag link = new DocumentTag();
        link.setDocument(document);
        link.setTag(tag);
        return link;
    }

    private static DocumentCollection documentCollection(Document document, Collection collection) {
        DocumentCollection link = new DocumentCollection();
        link.setId(new DocumentCollectionId(document.getId(), collection.getId()));
        link.setDocument(document);
        link.setCollection(collection);
        return link;
    }

    private static List<String> normalizeTaxonomySlugs(List<String> values, String label) {
        if (values == null) {
            return List.of();
        }
        LinkedHashSet<String> normalized = new LinkedHashSet<>();
        for (String value : values) {
            if (value == null || value.isBlank()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, label + " slug is required.");
            }
            normalized.add(value.strip());
        }
        return List.copyOf(normalized);
    }

    private void validateExtension(String extension) {
        if (extension == null || !allowedExtensions.contains(extension)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, INVALID_EXTENSION_MESSAGE);
        }
    }

    private static String normalizeMimeType(String mimeType) {
        if (mimeType == null || mimeType.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MIME type is required.");
        }
        return mimeType.strip().toLowerCase(Locale.ROOT);
    }

    @Transactional
    public DocumentUploadResponse upload(UUID uploaderUserId, UploadDocumentRequest request) {
        if (request == null || request.file() == null || request.file().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, EMPTY_FILE_MESSAGE);
        }

        String title = normalizeTitle(request.title());
        String description = normalizeDescription(request.description());
        MultipartFile file = request.file();
        String fileName = safeFileName(file.getOriginalFilename());
        String extension = extensionOf(fileName);

        if (extension == null || !allowedExtensions.contains(extension)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, INVALID_EXTENSION_MESSAGE);
        }
        if (file.getSize() > Integer.MAX_VALUE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The document is too large.");
        }
        String slug = resolveSlug(title, request.slug());

        String objectKey = DOCUMENT_FOLDER + "/" + UUID.randomUUID() + "." + extension;
        try (InputStream content = file.getInputStream()) {
            storageService.upload(objectKey, content, file.getSize(), mimeTypeOf(extension));
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, FILE_READ_MESSAGE);
        }
        deleteObjectIfTransactionRollsBack(objectKey);

        var uploader = userAccountRepository.getReferenceById(uploaderUserId);

        Media media = new Media();
        media.setUploadedBy(uploader);
        media.setFileName(fileName);
        media.setMimeType(mimeTypeOf(extension));
        media.setSizeBytes(Math.toIntExact(file.getSize()));
        media.setObjectKey(objectKey);
        media.setUploadObjectKey(objectKey);
        media.setStatus(MediaStatus.QUARANTINED);
        Media savedMedia = mediaRepository.saveAndFlush(media);

        Document document = new Document();
        document.setUploadedBy(uploader);
        document.setMedia(savedMedia);
        document.setTitle(title);
        document.setDescription(description);
        document.setSlug(slug);
        document.setVisibilityStatus(DocumentVisibilityStatus.HIDDEN);
        Document savedDocument;
        try {
            savedDocument = documentRepository.saveAndFlush(document);
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_SLUG_MESSAGE);
        }

        DocumentSubmission submission = new DocumentSubmission();
        submission.setDocument(savedDocument);
        submission.setSubmittedBy(uploader);
        submission.setMedia(savedMedia);
        submission.setSubmissionTitle(title);
        submission.setSubmissionDescription(description);
        submission.setSubmissionSlug(slug);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        submission.setSubmittedAt(Instant.now());
        DocumentSubmission savedSubmission = submissionRepository.saveAndFlush(submission);

        return new DocumentUploadResponse(
                savedDocument.getId(),
                savedSubmission.getId(),
                savedMedia.getId(),
                savedDocument.getTitle(),
                savedDocument.getSlug(),
                savedDocument.getDescription(),
                savedMedia.getFileName(),
                savedMedia.getMimeType(),
                savedMedia.getSizeBytes(),
                savedDocument.getVisibilityStatus(),
                savedMedia.getStatus(),
                savedSubmission.getStatus(),
                savedSubmission.getSubmittedAt());
    }

    private void deleteObjectIfTransactionRollsBack(String objectKey) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    storageService.delete(objectKey);
                }
            }
        });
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
        return Collections.unmodifiableSet(extensions);
    }

    private static String normalizeTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, INVALID_TITLE_MESSAGE);
        }
        return title.strip();
    }

    private static String normalizeDescription(String description) {
        if (description == null || description.isBlank()) {
            return null;
        }
        return description.strip();
    }

    private String resolveSlug(String title, String requestedSlug) {
        String manualSlug = requestedSlug == null ? null : requestedSlug.strip();
        if (manualSlug != null && !manualSlug.isBlank()) {
            if (!SLUG_PATTERN.matcher(manualSlug).matches()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, INVALID_SLUG_MESSAGE);
            }
            if (documentRepository.existsBySlug(manualSlug)) {
                throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_SLUG_MESSAGE);
            }
            return manualSlug;
        }

        for (int attempt = 0; attempt < 5; attempt++) {
            String generatedSlug = createSlug(title);
            if (!documentRepository.existsBySlug(generatedSlug)) {
                return generatedSlug;
            }
        }
        throw new ApiException(HttpStatus.CONFLICT, "Could not generate a unique document slug.");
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
        if (extensionStart <= 0) {
            return fileName.substring(0, 255);
        }

        String extension = fileName.substring(extensionStart);
        int baseLength = Math.max(1, 255 - extension.length());
        return fileName.substring(0, baseLength) + extension;
    }

    private static String extensionOf(String fileName) {
        int dot = fileName.lastIndexOf('.');
        if (dot <= 0 || dot == fileName.length() - 1) {
            return null;
        }
        return fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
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

    private static String createSlug(String title) {
        String base = Normalizer.normalize(title, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isBlank()) {
            base = "document";
        }
        return base + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
    }

}
