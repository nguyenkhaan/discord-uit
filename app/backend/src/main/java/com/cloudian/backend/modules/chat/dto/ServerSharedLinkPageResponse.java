package com.cloudian.backend.modules.chat.dto;

import java.util.List;

public record ServerSharedLinkPageResponse(
        List<ServerSharedLinkItemResponse> items,
        int page,
        int size,
        long totalElements,
        boolean hasMore) {
}
