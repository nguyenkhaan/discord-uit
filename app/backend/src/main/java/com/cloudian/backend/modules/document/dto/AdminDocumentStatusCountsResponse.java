package com.cloudian.backend.modules.document.dto;

/** Submission counts per admin list tab; removed documents only count under removed. */
public record AdminDocumentStatusCountsResponse(
        long all,
        long pendingProcessing,
        long pendingReview,
        long approved,
        long rejected,
        long removed) {
}
