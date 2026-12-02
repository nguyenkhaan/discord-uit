package com.cloudian.backend.modules.forum.dto;

import java.util.List;

public record AdminForumPostPageResponse(
        List<AdminForumPostResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages) {
}
