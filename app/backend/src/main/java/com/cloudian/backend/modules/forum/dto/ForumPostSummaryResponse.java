package com.cloudian.backend.modules.forum.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Bài trong danh sách công khai; bài ẩn danh chỉ có biệt danh, không có thông tin tác giả.
 * lastActivityAt là lúc đăng hoặc lúc có bình luận gần nhất.
 */
public record ForumPostSummaryResponse(
        UUID id,
        String title,
        String excerpt,
        List<String> topics,
        boolean anonymous,
        String authorName,
        String authorAvatarUrl,
        boolean mine,
        long commentCount,
        Instant lastActivityAt,
        Instant createdAt,
        String coverImageUrl,
        String coverPosition,
        ForumReactionSummaryResponse reactions) {
    public ForumPostSummaryResponse(UUID id, String title, String excerpt, List<String> topics,
            boolean anonymous, String authorName, boolean mine, long commentCount,
            Instant lastActivityAt, Instant createdAt) {
        this(id, title, excerpt, topics, anonymous, authorName, null, mine, commentCount,
                lastActivityAt, createdAt, null, "center", ForumReactionSummaryResponse.EMPTY);
    }

    public ForumPostSummaryResponse(UUID id, String title, String excerpt, List<String> topics,
            boolean anonymous, String authorName, boolean mine, long commentCount,
            Instant lastActivityAt, Instant createdAt, String coverImageUrl) {
        this(id, title, excerpt, topics, anonymous, authorName, null, mine, commentCount,
                lastActivityAt, createdAt, coverImageUrl, "center", ForumReactionSummaryResponse.EMPTY);
    }

    public ForumPostSummaryResponse(UUID id, String title, String excerpt, List<String> topics,
            boolean anonymous, String authorName, boolean mine, long commentCount,
            Instant lastActivityAt, Instant createdAt, String coverImageUrl, String coverPosition) {
        this(id, title, excerpt, topics, anonymous, authorName, null, mine, commentCount,
                lastActivityAt, createdAt, coverImageUrl, coverPosition, ForumReactionSummaryResponse.EMPTY);
    }

    public ForumPostSummaryResponse(UUID id, String title, String excerpt, List<String> topics,
            boolean anonymous, String authorName, boolean mine, long commentCount,
            Instant lastActivityAt, Instant createdAt, String coverImageUrl, String coverPosition,
            ForumReactionSummaryResponse reactions) {
        this(id, title, excerpt, topics, anonymous, authorName, null, mine, commentCount,
                lastActivityAt, createdAt, coverImageUrl, coverPosition, reactions);
    }
}
