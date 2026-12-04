package com.cloudian.backend.modules.document.dto;

import java.util.List;

public record MyDocumentPageResponse(
        List<MyDocumentResponse> documents,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}
