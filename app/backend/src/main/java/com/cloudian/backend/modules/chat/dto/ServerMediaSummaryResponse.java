package com.cloudian.backend.modules.chat.dto;

public record ServerMediaSummaryResponse(
        long imageCount,
        long fileCount,
        long linkCount) {
}
