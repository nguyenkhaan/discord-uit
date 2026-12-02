package com.cloudian.backend.modules.document.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;

public record MyDocumentResponse(
        UUID id,
        String title,
        String description,
        String fileName,
        List<String> categories,
        Instant createdAt,
        Instant submittedAt,
        DocumentSubmissionStatus status,
        String rejectionReason
) {
}
