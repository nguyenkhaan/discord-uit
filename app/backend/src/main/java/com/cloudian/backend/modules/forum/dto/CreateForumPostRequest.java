package com.cloudian.backend.modules.forum.dto;

import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** content là chuỗi JSON của trình soạn Tiptap */
public record CreateForumPostRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank String content,
        @Size(max = 5) List<String> topics,
        @NotNull Boolean anonymous,
        UUID coverMediaId) {
    public CreateForumPostRequest(String title, String content, List<String> topics, Boolean anonymous) {
        this(title, content, topics, anonymous, null);
    }
}
