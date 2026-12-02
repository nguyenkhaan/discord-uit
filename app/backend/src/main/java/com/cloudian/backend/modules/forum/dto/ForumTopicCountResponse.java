package com.cloudian.backend.modules.forum.dto;

/** Chủ đề và số bài đã duyệt có chủ đề đó */
public record ForumTopicCountResponse(
        String topic,
        long postCount) {
}
