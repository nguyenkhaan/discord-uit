package com.cloudian.backend.modules.document.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PublicDocumentResponse(
        UUID documentId,
        String title,
        String description,
        String slug,
        String fileName,
        String mimeType,
        Integer sizeBytes,
        List<String> collectionSlugs,
        List<String> tagSlugs,
        Instant publishedAt) {
}
