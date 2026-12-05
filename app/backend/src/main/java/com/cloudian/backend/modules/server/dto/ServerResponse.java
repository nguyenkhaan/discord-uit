package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ServerMemberRole;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.models.Server;

public record ServerResponse(
        UUID id,
        String name,
        String description,
        String groupImageUrl,        // short-lived presigned link, NOT the object key stored in the DB
        ServerMemberRole myRole,
        ServerStatus status,
        long memberCount,
        long onlineMemberCount,
        Instant createdAt
) {

    public ServerResponse(
            UUID id,
            String name,
            String description,
            String groupImageUrl,
            ServerMemberRole myRole,
            ServerStatus status,
            long memberCount,
            Instant createdAt) {
        this(id, name, description, groupImageUrl, myRole, status, memberCount, 0L, createdAt);
    }

    public static ServerResponse of(Server server, String groupImageUrl,
                                    ServerMemberRole myRole, long memberCount) {
        return of(server, groupImageUrl, myRole, memberCount, 0L);
    }

    public static ServerResponse of(Server server, String groupImageUrl,
                                    ServerMemberRole myRole, long memberCount,
                                    long onlineMemberCount) {
        return new ServerResponse(
                server.getId(),
                server.getName(),
                server.getDescription(),
                groupImageUrl,
                myRole,
                server.getStatus(),
                memberCount,
                onlineMemberCount,
                server.getCreatedAt());
    }
}
