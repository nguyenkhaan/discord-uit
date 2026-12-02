package com.cloudian.backend.repositories;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.ForumPost;

public interface ForumPostRepository extends JpaRepository<ForumPost, UUID> {

    /**
     * PostgreSQL-native search is used because topics is mapped to a text[] column
     * and content is stored as JSON. The service always supplies non-null strings
     * for keyword and status to avoid ambiguous null parameter types in PostgreSQL.
     */
    @Query(
            value = """
                    select p.*
                    from forum_post p
                    where p.author_user_id = :userId
                      and p.deleted_at is null
                      and (
                          :keyword = ''
                          or p.title ilike concat('%', :keyword, '%')
                          or coalesce(cast(p.content as text), '') ilike concat('%', :keyword, '%')
                          or coalesce(array_to_string(p.topics, ' '), '') ilike concat('%', :keyword, '%')
                      )
                      and (:status = '' or p.status = :status)
                    order by p.created_at desc, p.id desc
                    """,
            countQuery = """
                    select count(*)
                    from forum_post p
                    where p.author_user_id = :userId
                      and p.deleted_at is null
                      and (
                          :keyword = ''
                          or p.title ilike concat('%', :keyword, '%')
                          or coalesce(cast(p.content as text), '') ilike concat('%', :keyword, '%')
                          or coalesce(array_to_string(p.topics, ' '), '') ilike concat('%', :keyword, '%')
                      )
                      and (:status = '' or p.status = :status)
                    """,
            nativeQuery = true)
    Page<ForumPost> searchOwnedPosts(
            @Param("userId") UUID userId,
            @Param("keyword") String keyword,
            @Param("status") String status,
            Pageable pageable);

    Optional<ForumPost> findByIdAndAuthor_IdAndDeletedAtIsNull(UUID id, UUID authorId);
}
