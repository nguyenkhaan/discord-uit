package com.cloudian.backend.modules.home.dto;

import java.time.Instant;
import java.util.UUID;

/** Một tin nhắn gần đây trong server của người dùng; preview đã được cắt ngắn */
public record HomeActivityResponse(
        UUID messageId,
        UUID serverId,
        String serverName,
        String actorName,
        HomeActivityKind kind,
        String preview,
        Instant createdAt) {
}
