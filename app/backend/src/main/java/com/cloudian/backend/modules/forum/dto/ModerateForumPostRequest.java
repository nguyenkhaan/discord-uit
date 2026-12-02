package com.cloudian.backend.modules.forum.dto;

import jakarta.validation.constraints.Size;

/** Lý do từ chối/gỡ bài; bắt buộc khi từ chối hoặc gỡ */
public record ModerateForumPostRequest(
        @Size(max = 1_000) String reason) {
}
