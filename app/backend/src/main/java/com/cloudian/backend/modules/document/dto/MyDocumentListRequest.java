package com.cloudian.backend.modules.document.dto;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record MyDocumentListRequest(
        @Min(0) Integer page,
        @Min(1) @Max(MAX_PAGE_SIZE) Integer size,
        @Size(max = 120) String keyword,
        DocumentSubmissionStatus status
) {
    public static final int DEFAULT_PAGE = 0;
    public static final int DEFAULT_PAGE_SIZE = 5;
    public static final int MAX_PAGE_SIZE = 50;

    public MyDocumentListRequest {
        page = page == null ? DEFAULT_PAGE : page;
        size = size == null ? DEFAULT_PAGE_SIZE : size;
        keyword = keyword == null || keyword.isBlank() ? null : keyword.trim();
    }
}
