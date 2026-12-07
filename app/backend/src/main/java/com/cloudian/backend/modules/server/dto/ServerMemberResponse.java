package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerMemberRole;
import com.cloudian.backend.models.ServerMembership;
import com.fasterxml.jackson.annotation.JsonProperty;

public record ServerMemberResponse(
        UUID userId,
        String fullName,
        String avatarUrl,
        ServerMemberRole role,
        @JsonProperty("isOwner") boolean isOwner,
        boolean online,
        Instant joinedAt
) {

    public ServerMemberResponse(
            UUID userId,
            String fullName,
            ServerMemberRole role,
            boolean isOwner,
            Instant joinedAt) {
        this(userId, fullName, null, role, isOwner, false, joinedAt);
    }

    public static ServerMemberResponse from(ServerMembership membership) {
        return from(membership, null, false);
    }

    public static ServerMemberResponse from(
            ServerMembership membership,
            String avatarUrl,
            boolean online) {
        return new ServerMemberResponse(
                membership.getUser().getId(),
                membership.getUser().getFullName(),
                avatarUrl,
                membership.getRole(),
                membership.getRole() == ServerMemberRole.OWNER,
                online,
                membership.getJoinedAt());
    }
}