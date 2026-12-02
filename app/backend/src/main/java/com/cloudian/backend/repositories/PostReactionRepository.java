package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.PostReaction;
import com.cloudian.backend.models.ids.PostReactionId;

public interface PostReactionRepository extends JpaRepository<PostReaction, PostReactionId> {

    /** Thêm hoặc đổi reaction trong một câu lệnh, tránh trùng khi bấm liên tục */
    @Modifying
    @Query(value = """
            INSERT INTO post_reaction (forum_post_id, user_id, reaction, created_at, updated_at)
            VALUES (:postId, :userId, :reaction, now(), now())
            ON CONFLICT (forum_post_id, user_id)
            DO UPDATE SET reaction = EXCLUDED.reaction, updated_at = now()
            WHERE post_reaction.reaction IS DISTINCT FROM EXCLUDED.reaction
            """, nativeQuery = true)
    int upsert(
            @Param("postId") UUID postId,
            @Param("userId") UUID userId,
            @Param("reaction") String reaction);

    @Modifying
    @Query("DELETE FROM PostReaction r WHERE r.id.forumPostId = :postId AND r.id.userId = :userId")
    int deleteReaction(@Param("postId") UUID postId, @Param("userId") UUID userId);

    @Query(value = """
            SELECT r.forum_post_id AS "targetId",
                   COUNT(*) FILTER (WHERE CAST(r.reaction AS text) = 'LIKE') AS "likeCount",
                   COUNT(*) FILTER (WHERE CAST(r.reaction AS text) = 'DISLIKE') AS "dislikeCount",
                   MAX(CASE WHEN r.user_id = CAST(:viewerId AS uuid) THEN CAST(r.reaction AS text) END) AS "myReaction"
            FROM post_reaction r
            WHERE r.forum_post_id IN (:postIds)
            GROUP BY r.forum_post_id
            """, nativeQuery = true)
    List<ForumReactionStats> findStats(
            @Param("postIds") Collection<UUID> postIds,
            @Param("viewerId") UUID viewerId);
}
