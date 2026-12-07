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
        Instant publishedAt,
        Integer pageCount,
        long downloadCount,
        String uploaderName) {

    public PublicDocumentResponse(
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
        this(documentId, title, description, slug, fileName, mimeType, sizeBytes,
                collectionSlugs, tagSlugs, publishedAt, null, 0L, null);
    }
}
