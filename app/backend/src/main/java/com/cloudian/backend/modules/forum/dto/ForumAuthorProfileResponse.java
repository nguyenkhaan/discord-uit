package com.cloudian.backend.modules.forum.dto;

import java.util.UUID;

/**
 * Hồ sơ tác giả công khai gắn với một bài viết (U07).
 * Với bài ẩn danh, tuyệt đối không trả userId, fullName, avatarUrl hay thống kê.
 */
public record ForumAuthorProfileResponse(
        boolean anonymous,
        String displayName,
        UUID userId,
        String fullName,
        String avatarUrl,
        Long approvedPostCount,
        Long visibleCommentCount) {

    public static ForumAuthorProfileResponse anonymousProfile(String alias) {
        return new ForumAuthorProfileResponse(true, alias, null, null, null, null, null);
    }

    public static ForumAuthorProfileResponse publicProfile(
            UUID userId,
            String fullName,
            String avatarUrl,
            long approvedPostCount,
            long visibleCommentCount) {
        return new ForumAuthorProfileResponse(
                false,
                fullName,
                userId,
                fullName,
                avatarUrl,
                approvedPostCount,
                visibleCommentCount);
    }
}
