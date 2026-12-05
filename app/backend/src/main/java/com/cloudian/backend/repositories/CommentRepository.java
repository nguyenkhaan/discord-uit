package com.cloudian.backend.repositories;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.Comment;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    /** Số bình luận còn hiện và lúc bình luận gần nhất của một bài */
    interface PostCommentStats {
        UUID getPostId();

        long getCommentCount();

        Instant getLastCommentAt();
    }

    /** Mọi bình luận của bài (kể cả đã xoá để giữ mạch trả lời), cũ đến mới */
    @Query("""
            SELECT c FROM Comment c
            WHERE c.forumPost.id = :postId
            ORDER BY c.createdAt ASC, c.id ASC
            """)
    List<Comment> findThread(@Param("postId") UUID postId, Pageable pageable);

    /** Người này đã từng bình luận ẩn danh trong bài chưa */
    boolean existsByForumPost_IdAndAuthor_IdAndAnonymousTrue(UUID forumPostId, UUID authorUserId);

    @Query("""
            SELECT c.forumPost.id AS postId,
                   count(c) AS commentCount,
                   max(c.createdAt) AS lastCommentAt
            FROM Comment c
            WHERE c.forumPost.id IN :postIds
              AND c.deletedAt IS NULL
              AND c.status = com.cloudian.backend.commons.enums.CommentStatus.VISIBLE
            GROUP BY c.forumPost.id
            """)
    List<PostCommentStats> findStats(@Param("postIds") Collection<UUID> postIds);

    @Query("""
            SELECT count(c)
            FROM Comment c
            WHERE c.author.id = :authorId
              AND c.anonymous = false
              AND c.deletedAt IS NULL
              AND c.status = com.cloudian.backend.commons.enums.CommentStatus.VISIBLE
              AND c.forumPost.deletedAt IS NULL
              AND c.forumPost.status = com.cloudian.backend.commons.enums.ForumPostStatus.APPROVED
            """)
    long countVisiblePublicByAuthor(@Param("authorId") UUID authorId);
}
