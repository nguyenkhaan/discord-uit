package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.CommentReaction;
import com.cloudian.backend.models.ids.CommentReactionId;

public interface CommentReactionRepository extends JpaRepository<CommentReaction, CommentReactionId> {

    /** Thêm hoặc đổi reaction trong một câu lệnh, tránh trùng khi bấm liên tục */
    @Modifying
    @Query(value = """
            INSERT INTO comment_reaction (comment_id, user_id, reaction, created_at, updated_at)
            VALUES (:commentId, :userId, :reaction, now(), now())
            ON CONFLICT (comment_id, user_id)
            DO UPDATE SET reaction = EXCLUDED.reaction, updated_at = now()
            WHERE comment_reaction.reaction IS DISTINCT FROM EXCLUDED.reaction
            """, nativeQuery = true)
    int upsert(
            @Param("commentId") UUID commentId,
            @Param("userId") UUID userId,
            @Param("reaction") String reaction);

    @Modifying
    @Query("DELETE FROM CommentReaction r WHERE r.id.commentId = :commentId AND r.id.userId = :userId")
    int deleteReaction(@Param("commentId") UUID commentId, @Param("userId") UUID userId);

    @Query(value = """
            SELECT r.comment_id AS "targetId",
                   COUNT(*) FILTER (WHERE CAST(r.reaction AS text) = 'LIKE') AS "likeCount",
                   COUNT(*) FILTER (WHERE CAST(r.reaction AS text) = 'DISLIKE') AS "dislikeCount",
                   MAX(CASE WHEN r.user_id = CAST(:viewerId AS uuid) THEN CAST(r.reaction AS text) END) AS "myReaction"
            FROM comment_reaction r
            WHERE r.comment_id IN (:commentIds)
            GROUP BY r.comment_id
            """, nativeQuery = true)
    List<ForumReactionStats> findStats(
            @Param("commentIds") Collection<UUID> commentIds,
            @Param("viewerId") UUID viewerId);
}
