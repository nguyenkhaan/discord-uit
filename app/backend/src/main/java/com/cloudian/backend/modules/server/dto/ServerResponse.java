package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.List;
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
        Instant createdAt,
        List<MemberPreview> memberPreviews
) {

    public record MemberPreview(
            UUID userId,
            String fullName,
            String avatarUrl
    ) {
    }

    public ServerResponse(
            UUID id,
            String name,
            String description,
            String groupImageUrl,
            ServerMemberRole myRole,
            ServerStatus status,
            long memberCount,
            Instant createdAt) {
        this(id, name, description, groupImageUrl, myRole, status, memberCount, 0L, createdAt, List.of());
    }

    public ServerResponse(
            UUID id,
            String name,
            String description,
            String groupImageUrl,
            ServerMemberRole myRole,
            ServerStatus status,
            long memberCount,
            long onlineMemberCount,
            Instant createdAt) {
        this(id, name, description, groupImageUrl, myRole, status, memberCount, onlineMemberCount, createdAt, List.of());
    }

    public static ServerResponse of(Server server, String groupImageUrl,
                                    ServerMemberRole myRole, long memberCount) {
        return of(server, groupImageUrl, myRole, memberCount, 0L, List.of());
    }

    public static ServerResponse of(Server server, String groupImageUrl,
                                    ServerMemberRole myRole, long memberCount,
                                    long onlineMemberCount) {
        return of(server, groupImageUrl, myRole, memberCount, onlineMemberCount, List.of());
    }

    public static ServerResponse of(Server server, String groupImageUrl,
                                    ServerMemberRole myRole, long memberCount,
                                    long onlineMemberCount, List<MemberPreview> memberPreviews) {
        return new ServerResponse(
                server.getId(),
                server.getName(),
                server.getDescription(),
                groupImageUrl,
                myRole,
                server.getStatus(),
                memberCount,
                onlineMemberCount,
                server.getCreatedAt(),
                memberPreviews == null ? List.of() : memberPreviews);
    }
}
