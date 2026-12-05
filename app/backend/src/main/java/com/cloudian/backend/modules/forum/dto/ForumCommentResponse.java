package com.cloudian.backend.modules.forum.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Bình luận. Bình luận ẩn danh dùng biệt danh trong bài, không có thông tin tác giả thật.
 * Bình luận đã xoá/gỡ chỉ còn khung (content, authorName null) để giữ mạch trả lời.
 */
public record ForumCommentResponse(
        UUID id,
        UUID parentId,
        String content,
        boolean anonymous,
        String authorName,
        String authorAvatarUrl,
        boolean byPostAuthor,
        boolean mine,
        boolean deleted,
        boolean edited,
        Instant createdAt,
        ForumReactionSummaryResponse reactions) {

    public ForumCommentResponse(
            UUID id,
            UUID parentId,
            String content,
            boolean anonymous,
            String authorName,
            boolean byPostAuthor,
            boolean mine,
            boolean deleted,
            boolean edited,
            Instant createdAt,
            ForumReactionSummaryResponse reactions) {
        this(id, parentId, content, anonymous, authorName, null, byPostAuthor, mine, deleted, edited, createdAt, reactions);
    }
}
