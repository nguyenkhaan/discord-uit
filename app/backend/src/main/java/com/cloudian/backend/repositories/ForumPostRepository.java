package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.models.ForumPost;

import jakarta.persistence.LockModeType;

public interface ForumPostRepository extends JpaRepository<ForumPost, UUID> {

    /** Chủ đề và số bài đã duyệt có chủ đề đó */
    interface TopicCount {
        String getTopic();

        long getPostCount();
    }

    interface AuthorPostCount {
        UUID getUserId();

        long getPostCount();
    }

    @Query("""
            SELECT p.author.id AS userId, COUNT(p.id) AS postCount
            FROM ForumPost p
            WHERE p.author.id IN :userIds
              AND p.deletedAt IS NULL
            GROUP BY p.author.id
            """)
    List<AuthorPostCount> countPostsByAuthorIds(@Param("userIds") Collection<UUID> userIds);

    long countByStatusAndDeletedAtIsNull(ForumPostStatus status);

    /**
     * Bài công khai: đã duyệt, chưa xoá; lọc theo từ khoá trong tiêu đề và
     * theo một trong các chủ đề. topics là mảng Postgres dạng {"a","b"}, rỗng là {}.
     * sort: NEWEST (mới đăng), ACTIVE (bình luận gần nhất), TOP (nhiều bình luận).
     */
    @Query(value = """
            SELECT p.*
            FROM forum_post p
            LEFT JOIN (
                SELECT c.forum_post_id,
                       count(*) AS comment_count,
                       max(c.created_at) AS last_comment_at
                FROM comment c
                WHERE c.deleted_at IS NULL
                  AND CAST(c.status AS text) = 'VISIBLE'
                GROUP BY c.forum_post_id
            ) stats ON stats.forum_post_id = p.id
            WHERE CAST(p.status AS text) = 'APPROVED'
              AND p.deleted_at IS NULL
              AND (CAST(:keyword AS text) = ''
                   OR p.title ILIKE CONCAT('%', CAST(:keyword AS text), '%') ESCAPE '\\')
              AND (cardinality(CAST(:topics AS text[])) = 0
                   OR p.topics && CAST(:topics AS text[]))
              AND (NOT :unanswered OR NOT EXISTS (
                   SELECT 1 FROM comment c
                   WHERE c.forum_post_id = p.id
                     AND c.deleted_at IS NULL
                     AND CAST(c.status AS text) = 'VISIBLE'
              ))
            ORDER BY
              CASE WHEN CAST(:sort AS text) = 'ACTIVE'
                   THEN GREATEST(p.created_at, COALESCE(stats.last_comment_at, p.created_at)) END DESC,
              CASE WHEN CAST(:sort AS text) = 'TOP'
                   THEN COALESCE(stats.comment_count, 0) END DESC,
              p.created_at DESC,
              p.id DESC
            """, countQuery = """
            SELECT count(*)
            FROM forum_post p
            WHERE CAST(p.status AS text) = 'APPROVED'
              AND p.deleted_at IS NULL
              AND (CAST(:keyword AS text) = ''
                   OR p.title ILIKE CONCAT('%', CAST(:keyword AS text), '%') ESCAPE '\\')
              AND (cardinality(CAST(:topics AS text[])) = 0
                   OR p.topics && CAST(:topics AS text[]))
              AND (NOT :unanswered OR NOT EXISTS (
                   SELECT 1 FROM comment c
                   WHERE c.forum_post_id = p.id
                     AND c.deleted_at IS NULL
                     AND CAST(c.status AS text) = 'VISIBLE'
              ))
            """, nativeQuery = true)
    Page<ForumPost> searchApproved(
            @Param("keyword") String keyword,
            @Param("topics") String topicsArray,
            @Param("sort") String sort,
            @Param("unanswered") boolean unanswered,
            Pageable pageable);

    default Page<ForumPost> searchApproved(
            String keyword,
            String topicsArray,
            String sort,
            Pageable pageable) {
        return searchApproved(keyword, topicsArray, sort, false, pageable);
    }

    /** Chủ đề xuất hiện nhiều nhất trong các bài đã duyệt */
    @Query(value = """
            SELECT t.topic AS "topic", count(*) AS "postCount"
            FROM forum_post p
            CROSS JOIN LATERAL unnest(p.topics) AS t(topic)
            WHERE CAST(p.status AS text) = 'APPROVED'
              AND p.deleted_at IS NULL
            GROUP BY t.topic
            ORDER BY "postCount" DESC, t.topic ASC
            LIMIT :limit
            """, nativeQuery = true)
    List<TopicCount> findPopularTopics(@Param("limit") int limit);

    /** Trạng thái và số bài chưa xoá */
    interface StatusCount {
        String getStatus();

        long getPostCount();
    }

    /** Danh sách cho admin: mọi trạng thái (status rỗng là tất cả), mới nhất trước */
    @Query(value = """
            SELECT p.*
            FROM forum_post p
            WHERE p.deleted_at IS NULL
              AND (CAST(:status AS text) = '' OR CAST(p.status AS text) = CAST(:status AS text))
              AND (CAST(:keyword AS text) = ''
                   OR p.title ILIKE CONCAT('%', CAST(:keyword AS text), '%') ESCAPE '\\')
            ORDER BY p.created_at DESC, p.id DESC
            """, countQuery = """
            SELECT count(*)
            FROM forum_post p
            WHERE p.deleted_at IS NULL
              AND (CAST(:status AS text) = '' OR CAST(p.status AS text) = CAST(:status AS text))
              AND (CAST(:keyword AS text) = ''
                   OR p.title ILIKE CONCAT('%', CAST(:keyword AS text), '%') ESCAPE '\\')
            """, nativeQuery = true)
    Page<ForumPost> searchForAdmin(
            @Param("status") String status,
            @Param("keyword") String keyword,
            Pageable pageable);

    @Query(value = """
            SELECT CAST(p.status AS text) AS "status", count(*) AS "postCount"
            FROM forum_post p
            WHERE p.deleted_at IS NULL
            GROUP BY p.status
            """, nativeQuery = true)
    List<StatusCount> countByStatus();

    @Query(value = """
            SELECT CAST(p.status AS text) AS "status", count(*) AS "postCount"
            FROM forum_post p
            WHERE p.author_user_id = :authorId
              AND p.deleted_at IS NULL
            GROUP BY p.status
            """, nativeQuery = true)
    List<StatusCount> countByAuthorStatus(@Param("authorId") UUID authorId);

    long countByAuthor_IdAndStatusAndDeletedAtIsNullAndAnonymousFalse(UUID authorUserId, ForumPostStatus status);

    /** Khoá bài khi admin duyệt/từ chối/gỡ để hai admin không ghi đè nhau */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM ForumPost p WHERE p.id = :postId AND p.deletedAt IS NULL")
    Optional<ForumPost> findForUpdate(@Param("postId") UUID postId);

    /** Bài của tác giả, chưa xoá */
    Page<ForumPost> findByAuthor_IdAndDeletedAtIsNull(UUID authorUserId, Pageable pageable);

    /** Bài chưa xoá, nạp sẵn tác giả */
    @EntityGraph(attributePaths = "author")
    Optional<ForumPost> findByIdAndDeletedAtIsNull(UUID postId);
}
