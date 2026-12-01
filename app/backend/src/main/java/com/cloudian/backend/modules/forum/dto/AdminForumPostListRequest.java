package com.cloudian.backend.modules.forum.dto;

import com.cloudian.backend.commons.enums.ForumPostStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/** Danh sách bài cho admin: status bỏ trống là mọi trạng thái, q tìm theo tiêu đề */
public record AdminForumPostListRequest(
        @Min(0) Integer page,
        @Min(1) @Max(MAX_PAGE_SIZE) Integer size,
        @Size(max = 100) String q,
        ForumPostStatus status) {

    public static final int DEFAULT_PAGE_SIZE = 10;
    public static final int MAX_PAGE_SIZE = 50;

    public AdminForumPostListRequest {
        page = page == null ? 0 : page;
        size = size == null ? DEFAULT_PAGE_SIZE : size;
        q = q == null ? "" : q.strip();
    }
}
