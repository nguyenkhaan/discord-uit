package com.cloudian.backend.modules.forum.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ForumPostStatus;

/** Bài trong bảng kiểm duyệt; bài ẩn danh chỉ có biệt danh */
public record AdminForumPostResponse(
        UUID id,
        String title,
        String excerpt,
        List<String> topics,
        boolean anonymous,
        String authorName,
        ForumPostStatus status,
        String moderatedByName,
        Instant moderatedAt,
        String moderationReason,
        Instant createdAt,
        Instant updatedAt) {
}
