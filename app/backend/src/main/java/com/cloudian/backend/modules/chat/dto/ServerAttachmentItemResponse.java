package com.cloudian.backend.modules.chat.dto;

import java.time.Instant;
import java.util.UUID;

public record ServerAttachmentItemResponse(
        UUID mediaId,
        UUID messageId,
        UUID senderUserId,
        String url,
        String fileName,
        String mimeType,
        int sizeBytes,
        Instant createdAt) {
}
