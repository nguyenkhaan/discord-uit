package com.cloudian.backend.modules.document.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;

public record DocumentSubmissionResponse(
        UUID documentId,
        UUID submissionId,
        String title,
        String description,
        String slug,
        String fileName,
        String mimeType,
        Integer sizeBytes,
        List<String> collectionSlugs,
        List<String> tagSlugs,
        String submittedBy,
        DocumentVisibilityStatus visibilityStatus,
        MediaStatus mediaStatus,
        DocumentSubmissionStatus submissionStatus,
        Instant submittedAt,
        Instant reviewedAt,
        String rejectionReason,
        String removalReason,
        Integer pageCount,
        List<String> aiSuggestedCollectionNames
) {

    public DocumentSubmissionResponse(
            UUID documentId,
            UUID submissionId,
            String title,
            String description,
            String slug,
            String fileName,
            String mimeType,
            Integer sizeBytes,
            List<String> collectionSlugs,
            List<String> tagSlugs,
            String submittedBy,
            DocumentVisibilityStatus visibilityStatus,
            MediaStatus mediaStatus,
            DocumentSubmissionStatus submissionStatus,
            Instant submittedAt,
            Instant reviewedAt,
            String rejectionReason,
            String removalReason) {
        this(documentId, submissionId, title, description, slug, fileName, mimeType, sizeBytes,
                collectionSlugs, tagSlugs, submittedBy, visibilityStatus, mediaStatus, submissionStatus,
                submittedAt, reviewedAt, rejectionReason, removalReason, null, List.of());
    }

    public DocumentSubmissionResponse(
            UUID documentId, UUID submissionId, String title, String description, String slug,
            String fileName, String mimeType, Integer sizeBytes, List<String> collectionSlugs,
            List<String> tagSlugs, String submittedBy, DocumentVisibilityStatus visibilityStatus,
            MediaStatus mediaStatus, DocumentSubmissionStatus submissionStatus, Instant submittedAt,
            Instant reviewedAt, String rejectionReason, String removalReason, Integer pageCount) {
        this(documentId, submissionId, title, description, slug, fileName, mimeType, sizeBytes,
                collectionSlugs, tagSlugs, submittedBy, visibilityStatus, mediaStatus, submissionStatus,
                submittedAt, reviewedAt, rejectionReason, removalReason, pageCount, List.of());
    }
}
