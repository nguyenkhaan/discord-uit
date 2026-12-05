package com.cloudian.backend.modules.chat.dto;

import java.util.List;

public record ServerAttachmentPageResponse(
        List<ServerAttachmentItemResponse> items,
        int page,
        int size,
        long totalElements,
        boolean hasMore) {
}
