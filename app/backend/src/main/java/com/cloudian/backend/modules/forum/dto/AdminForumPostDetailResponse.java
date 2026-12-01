package com.cloudian.backend.modules.forum.dto;

/** Chi tiết bài cho admin; content là chuỗi JSON Tiptap */
public record AdminForumPostDetailResponse(
        AdminForumPostResponse post,
        String content) {
}
