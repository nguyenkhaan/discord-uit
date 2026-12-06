package com.cloudian.backend.modules.report.dto;

import java.util.List;

public record AdminReportPageResponse(
        List<AdminReportResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages,
        long openCount,
        long inReviewCount) {
}