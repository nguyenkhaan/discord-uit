package com.cloudian.backend.modules.serverinvite.invitelink.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerInviteStatus;

public record InviteLinkDetailsResponse(
        UUID serverId,
        String serverName,
        String groupImageUrl,
        String description,
        long memberCount,
        String inviterName,
        ServerInviteStatus status,
        Instant expiresAt,
        Integer maxUses,
        int useCount) {

    public InviteLinkDetailsResponse(
            UUID serverId,
            String serverName,
            String groupImageUrl,
            ServerInviteStatus status,
            Instant expiresAt,
            Integer maxUses,
            int useCount) {
        this(serverId, serverName, groupImageUrl, null, 0L, null, status, expiresAt, maxUses, useCount);
    }
}
