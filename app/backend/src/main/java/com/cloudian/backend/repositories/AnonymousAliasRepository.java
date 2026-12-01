package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.AnonymousAlias;

public interface AnonymousAliasRepository extends JpaRepository<AnonymousAlias, UUID> {

    Optional<AnonymousAlias> findByForumPost_IdAndUser_Id(UUID forumPostId, UUID userId);

    boolean existsByForumPost_IdAndDisplayAlias(UUID forumPostId, String displayAlias);

    /** Biệt danh của nhiều người trong một bài */
    @Query("""
            SELECT a FROM AnonymousAlias a
            WHERE a.forumPost.id = :postId AND a.user.id IN :userIds
            """)
    List<AnonymousAlias> findInPost(
            @Param("postId") UUID postId,
            @Param("userIds") Collection<UUID> userIds);

    /** Biệt danh của tác giả nhiều bài */
    @Query("""
            SELECT a FROM AnonymousAlias a
            WHERE a.forumPost.id IN :postIds AND a.user.id = a.forumPost.author.id
            """)
    List<AnonymousAlias> findPostAuthorAliases(@Param("postIds") Collection<UUID> postIds);
}
