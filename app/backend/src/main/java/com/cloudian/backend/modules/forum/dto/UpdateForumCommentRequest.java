package com.cloudian.backend.modules.forum.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateForumCommentRequest(
        @NotBlank @Size(max = 5_000) String content) {
}
