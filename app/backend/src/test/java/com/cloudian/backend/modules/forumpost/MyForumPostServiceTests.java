package com.cloudian.backend.modules.forumpost;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostListRequest;
import com.cloudian.backend.modules.forumpost.dto.UpdateMyForumPostRequest;
import com.cloudian.backend.repositories.ForumPostRepository;

import tools.jackson.databind.json.JsonMapper;

class MyForumPostServiceTests {

    private ForumPostRepository repository;
    private MyForumPostService service;

    @BeforeEach
    void setUp() {
        repository = mock(ForumPostRepository.class);
        service = new MyForumPostService(repository, JsonMapper.builder().build());
    }

    @Test
    void listsOwnedPostsWithStatusAndPaginationMetadata() {
        UUID ownerId = UUID.randomUUID();
        ForumPost post = post(ownerId, ForumPostStatus.APPROVED);
        when(repository.searchOwnedPosts(any(UUID.class), any(String.class), any(String.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(post), PageRequest.of(0, 5), 1));

        var response = service.listMyPosts(ownerId, new MyForumPostListRequest(0, 5, null, null));

        assertThat(response.totalElements()).isEqualTo(1);
        assertThat(response.posts()).hasSize(1);
        assertThat(response.posts().get(0).title()).isEqualTo("My post");
        assertThat(response.posts().get(0).content()).isEqualTo("Original content");
        verify(repository).searchOwnedPosts(ownerId, "", "", PageRequest.of(0, 5));
    }

    @Test
    void editingPostReturnsItToPendingReviewAndClearsOldModerationDecision() {
        UUID ownerId = UUID.randomUUID();
        ForumPost post = post(ownerId, ForumPostStatus.APPROVED);
        post.setModerationReason("Old moderation note");
        post.setModeratedAt(Instant.parse("2026-11-01T10:00:00Z"));
        post.setAiConfidence(0.98);
        when(repository.findByIdAndAuthor_IdAndDeletedAtIsNull(post.getId(), ownerId))
                .thenReturn(Optional.of(post));
        when(repository.save(post)).thenReturn(post);

        var response = service.updateMyPost(
                ownerId,
                post.getId(),
                new UpdateMyForumPostRequest(" Updated title ", "Updated content", List.of(" Java ", "Backend")));

        assertThat(post.getTitle()).isEqualTo("Updated title");
        assertThat(response.content()).isEqualTo("Updated content");
        assertThat(response.topics()).containsExactly("Java", "Backend");
        assertThat(post.getStatus()).isEqualTo(ForumPostStatus.PENDING_REVIEW);
        assertThat(post.getModerationReason()).isNull();
        assertThat(post.getModeratedAt()).isNull();
        assertThat(post.getAiConfidence()).isNull();
    }

    @Test
    void doesNotAllowEditingModeratorRemovedPost() {
        UUID ownerId = UUID.randomUUID();
        ForumPost post = post(ownerId, ForumPostStatus.REMOVED);
        when(repository.findByIdAndAuthor_IdAndDeletedAtIsNull(post.getId(), ownerId))
                .thenReturn(Optional.of(post));

        assertThatThrownBy(() -> service.updateMyPost(
                ownerId,
                post.getId(),
                new UpdateMyForumPostRequest("Updated", "Updated content", List.of())))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void softDeletesOnlyOwnedPost() {
        UUID ownerId = UUID.randomUUID();
        ForumPost post = post(ownerId, ForumPostStatus.APPROVED);
        when(repository.findByIdAndAuthor_IdAndDeletedAtIsNull(post.getId(), ownerId))
                .thenReturn(Optional.of(post));

        service.deleteMyPost(ownerId, post.getId());

        assertThat(post.getDeletedAt()).isNotNull();
        verify(repository).save(post);
    }

    private static ForumPost post(UUID ownerId, ForumPostStatus status) {
        UserAccount author = new UserAccount();
        author.setId(ownerId);
        author.setEmail("owner@example.com");
        author.setFullName("Post Owner");

        ForumPost post = new ForumPost();
        post.setId(UUID.randomUUID());
        post.setAuthor(author);
        post.setTitle("My post");
        post.setContent("{\"text\":\"Original content\"}");
        post.setTopics(List.of("Java", "Spring"));
        post.setStatus(status);
        post.setCreatedAt(Instant.parse("2026-11-20T10:00:00Z"));
        post.setUpdatedAt(Instant.parse("2026-11-20T10:00:00Z"));
        return post;
    }
}
