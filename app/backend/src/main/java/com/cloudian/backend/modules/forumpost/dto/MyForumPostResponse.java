package com.cloudian.backend.modules.forumpost.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ForumPostStatus;

public record MyForumPostResponse(
        UUID id,
        String title,
        String content,
        List<String> topics,
        boolean anonymous,
        Instant createdAt,
        Instant updatedAt,
        ForumPostStatus status,
        String moderationReason
) {
}
