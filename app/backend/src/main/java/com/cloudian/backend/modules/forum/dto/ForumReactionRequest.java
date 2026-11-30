package com.cloudian.backend.modules.forum.dto;

import com.cloudian.backend.commons.enums.ReactionType;

import jakarta.validation.constraints.NotNull;

/** Thả like/dislike; thả lại loại khác sẽ đổi reaction */
public record ForumReactionRequest(@NotNull ReactionType reaction) {
}
