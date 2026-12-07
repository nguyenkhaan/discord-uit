package com.cloudian.backend.modules.chat.dto;

import java.util.List;

import com.cloudian.backend.modules.server.dto.ChatMessageHistoryItem;

public record ChatMessageSearchResponse(
        List<ChatMessageHistoryItem> items,
        int page,
        int size,
        long totalElements,
        boolean hasMore) {
}
