package com.cloudian.backend.modules.serverinvite.directinvite.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerInviteStatus;

public record MyDirectInviteResponse(
        UUID inviteId,
        UUID serverId,
        String serverName,
        String groupImageUrl,
        long memberCount,
        String invitedBy,
        ServerInviteStatus status,
        Instant createdAt) {

    public MyDirectInviteResponse(
            UUID inviteId,
            UUID serverId,
            String serverName,
            String invitedBy,
            ServerInviteStatus status,
            Instant createdAt) {
        this(inviteId, serverId, serverName, null, 0L, invitedBy, status, createdAt);
    }
}
