package com.cloudian.backend.repositories;

import java.util.UUID;

/** Số like/dislike của một bài hoặc bình luận và reaction của người xem */
public interface ForumReactionStats {

    UUID getTargetId();

    Long getLikeCount();

    Long getDislikeCount();

    /** LIKE, DISLIKE hoặc null khi người xem chưa react */
    String getMyReaction();
}
