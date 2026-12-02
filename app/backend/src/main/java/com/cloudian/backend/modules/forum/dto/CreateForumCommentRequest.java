package com.cloudian.backend.modules.forum.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** parentId để trả lời một bình luận; anonymous có thể bị bắt buộc bật */
public record CreateForumCommentRequest(
        @NotBlank @Size(max = 5_000) String content,
        UUID parentId,
        Boolean anonymous) {
}
