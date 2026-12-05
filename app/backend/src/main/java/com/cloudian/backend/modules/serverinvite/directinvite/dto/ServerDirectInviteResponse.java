package com.cloudian.backend.modules.serverinvite.directinvite.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerInviteStatus;

public record ServerDirectInviteResponse(
        UUID inviteId,
        UUID recipientUserId,
        String recipientFullName,
        String recipientEmail,
        String recipientAvatarUrl,
        ServerInviteStatus status,
        Instant createdAt) {
}
