package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerStatus;

public record AdminServerResponse(
        UUID id,
        String name,
        String description,
        String groupImageUrl,
        UUID ownerUserId,
        String ownerName,
        String ownerAvatarUrl,
        long memberCount,
        ServerStatus status,
        Instant createdAt) {
}
