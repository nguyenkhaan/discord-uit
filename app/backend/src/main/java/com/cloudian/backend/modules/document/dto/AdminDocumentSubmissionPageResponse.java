package com.cloudian.backend.modules.document.dto;

import java.util.List;

public record AdminDocumentSubmissionPageResponse(
        List<DocumentSubmissionResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages) {
}
