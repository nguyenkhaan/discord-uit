package com.cloudian.backend.modules.chat.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.MessageLinkType;

public record ServerSharedLinkItemResponse(
        UUID messageId,
        UUID senderUserId,
        String url,
        String title,
        MessageLinkType linkedContentType,
        UUID linkedContentId,
        Instant createdAt) {
}
