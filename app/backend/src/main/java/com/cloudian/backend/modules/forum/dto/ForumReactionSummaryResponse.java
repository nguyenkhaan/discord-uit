package com.cloudian.backend.modules.forum.dto;

import com.cloudian.backend.commons.enums.ReactionType;

/** Số like/dislike và reaction của người xem; không có danh sách ai đã react */
public record ForumReactionSummaryResponse(
        long likeCount,
        long dislikeCount,
        ReactionType myReaction) {

    public static final ForumReactionSummaryResponse EMPTY = new ForumReactionSummaryResponse(0, 0, null);
}
