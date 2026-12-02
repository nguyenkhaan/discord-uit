package com.cloudian.backend.modules.forumpost.dto;

import java.util.List;

public record MyForumPostPageResponse(
        List<MyForumPostResponse> posts,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}
