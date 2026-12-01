package com.cloudian.backend.modules.forum.dto;

import java.time.Instant;
import java.util.UUID;

/** Danh tính thật của tác giả nội dung ẩn danh */
public record ForumIdentityRevealResponse(
        ForumIdentityTargetType targetType,
        UUID targetId,
        UUID postId,
        String alias,
        UUID userId,
        String fullName,
        String email,
        Instant revealedAt) {
}
