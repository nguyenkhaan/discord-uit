package com.cloudian.backend.modules.forum.dto;

import com.cloudian.backend.commons.enums.ForumPostStatus;

/** Số bài chưa xoá theo trạng thái */
public record ForumPostStatusCountResponse(
        ForumPostStatus status,
        long count) {
}
