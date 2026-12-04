package com.cloudian.backend.modules.forumpost.dto;

import java.util.List;
import java.util.Objects;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMyForumPostRequest(
        @NotBlank @Size(max = 255) String title,
        @NotBlank @Size(max = 20000) String content,
        @Size(max = 10) List<@NotBlank @Size(max = 40) String> topics
) {
    public UpdateMyForumPostRequest {
        topics = topics == null
                ? List.of()
                : topics.stream()
                        .filter(Objects::nonNull)
                        .map(String::trim)
                        .filter(topic -> !topic.isEmpty())
                        .distinct()
                        .limit(10)
                        .toList();
    }
}
