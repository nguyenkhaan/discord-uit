package com.cloudian.backend.modules.forum;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.lang.reflect.Method;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReactionType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forum.dto.ForumAuthorProfileResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostListRequest;
import com.cloudian.backend.modules.forum.dto.ForumPostPageResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostSort;
import com.cloudian.backend.modules.forum.dto.ForumPostStatusCountResponse;
import com.cloudian.backend.modules.forum.dto.ForumReactionSummaryResponse;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CommentReactionRepository;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.ForumReactionStats;
import com.cloudian.backend.repositories.PostReactionRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

class ForumPostServiceTest {

    private ForumPostRepository postRepository;
    private UserAccountRepository userAccountRepository;
    private CommentRepository commentRepository;
    private AnonymousAliasService aliasService;
    private ForumReactionService reactionService;
    private ForumMediaService mediaService;
    private UserProfileImageService userProfileImageService;
    private ForumPostService service;

    @BeforeEach
    void setUp() {
        postRepository = mock(ForumPostRepository.class);
        userAccountRepository = mock(UserAccountRepository.class);
        commentRepository = mock(CommentRepository.class);
        aliasService = mock(AnonymousAliasService.class);
        reactionService = mock(ForumReactionService.class);
        mediaService = mock(ForumMediaService.class);
        userProfileImageService = mock(UserProfileImageService.class);
        service = new ForumPostService(
                postRepository,
                userAccountRepository,
                commentRepository,
                aliasService,
                reactionService,
                mediaService,
                userProfileImageService);
    }

    @Test
    void searchBatchLoadsReactionsAndPassesUnansweredFlag() {
        UUID viewerId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        UserAccount author = user(authorId, "Nguyễn An", "user-avatars/a.png");

        UUID p1Id = UUID.randomUUID();
        UUID p2Id = UUID.randomUUID();
        ForumPost p1 = post(p1Id, author, "Câu hỏi 1", false, ForumPostStatus.APPROVED);
        ForumPost p2 = post(p2Id, author, "Câu hỏi 2", false, ForumPostStatus.APPROVED);

        when(postRepository.searchApproved(eq(""), eq("{}"), eq("NEWEST"), eq(true), eq(PageRequest.of(0, 20))))
                .thenReturn(new PageImpl<>(List.of(p1, p2), PageRequest.of(0, 20), 2));
        when(userAccountRepository.findAllById(any())).thenReturn(List.of(author));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/a.png"))
                .thenReturn("https://minio.local/a.png");
        when(aliasService.postAuthorAliases(any())).thenReturn(Map.of());
        when(commentRepository.findStats(anyCollection())).thenReturn(List.of());
        when(reactionService.postSummaries(eq(List.of(p1Id, p2Id)), eq(viewerId)))
                .thenReturn(Map.of(p1Id, new ForumReactionSummaryResponse(5, 1, ReactionType.LIKE)));

        ForumPostPageResponse response = service.search(
                viewerId,
                new ForumPostListRequest(0, 20, "", List.of(), ForumPostSort.NEWEST, true));

        assertThat(response.items()).hasSize(2);
        assertThat(response.items().get(0).authorAvatarUrl()).isEqualTo("https://minio.local/a.png");
        assertThat(response.items().get(0).reactions())
                .isEqualTo(new ForumReactionSummaryResponse(5, 1, ReactionType.LIKE));
        assertThat(response.items().get(1).reactions())
                .isEqualTo(ForumReactionSummaryResponse.EMPTY);
        verify(postRepository).searchApproved("", "{}", "NEWEST", true, PageRequest.of(0, 20));
    }

    @Test
    void searchApprovedUnansweredSqlRequiresVisibleStatusInBothMainAndCountQueries() throws Exception {
        Method method = ForumPostRepository.class.getMethod(
                "searchApproved", String.class, String.class, String.class, boolean.class, Pageable.class);
        Query query = method.getAnnotation(Query.class);

        assertThat(query).isNotNull();
        assertThat(query.value()).contains("NOT :unanswered OR NOT EXISTS");
        assertThat(query.value()).contains("CAST(c.status AS text) = 'VISIBLE'");
        assertThat(query.countQuery()).contains("NOT :unanswered OR NOT EXISTS");
        assertThat(query.countQuery()).contains("CAST(c.status AS text) = 'VISIBLE'");
    }

    @Test
    void postSummariesReturnsBatchStatsAndDefaultsMissingToEmpty() {
        PostReactionRepository postReactionRepo = mock(PostReactionRepository.class);
        ForumReactionService realReactionService = new ForumReactionService(
                postRepository, commentRepository, postReactionRepo, mock(CommentReactionRepository.class));

        UUID viewerId = UUID.randomUUID();
        UUID p1 = UUID.randomUUID();
        UUID p2 = UUID.randomUUID();

        ForumReactionStats stats1 = mock(ForumReactionStats.class);
        when(stats1.getTargetId()).thenReturn(p1);
        when(stats1.getLikeCount()).thenReturn(3L);
        when(stats1.getDislikeCount()).thenReturn(2L);
        when(stats1.getMyReaction()).thenReturn("DISLIKE");
        when(postReactionRepo.findStats(List.of(p1, p2), viewerId)).thenReturn(List.of(stats1));

        Map<UUID, ForumReactionSummaryResponse> summaries =
                realReactionService.postSummaries(List.of(p1, p2), viewerId);

        assertThat(summaries.get(p1)).isEqualTo(new ForumReactionSummaryResponse(3, 2, ReactionType.DISLIKE));
        assertThat(summaries.get(p2)).isEqualTo(ForumReactionSummaryResponse.EMPTY);
    }

    @Test
    void myStatusCountsReturnsAllStatusesWithZeroDefaults() {
        UUID userId = UUID.randomUUID();
        ForumPostRepository.StatusCount approved = mock(ForumPostRepository.StatusCount.class);
        when(approved.getStatus()).thenReturn("APPROVED");
        when(approved.getPostCount()).thenReturn(4L);
        ForumPostRepository.StatusCount pending = mock(ForumPostRepository.StatusCount.class);
        when(pending.getStatus()).thenReturn("PENDING_REVIEW");
        when(pending.getPostCount()).thenReturn(2L);

        when(postRepository.countByAuthorStatus(userId)).thenReturn(List.of(approved, pending));

        List<ForumPostStatusCountResponse> counts = service.myStatusCounts(userId);

        assertThat(counts).containsExactlyInAnyOrder(
                new ForumPostStatusCountResponse(ForumPostStatus.APPROVED, 4L),
                new ForumPostStatusCountResponse(ForumPostStatus.PENDING_REVIEW, 2L),
                new ForumPostStatusCountResponse(ForumPostStatus.REJECTED, 0L),
                new ForumPostStatusCountResponse(ForumPostStatus.REMOVED, 0L));
    }

    @Test
    void authorProfileReturnsPublicIdentityAvatarAndCountsForNonAnonymousPost() {
        UUID viewerId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();
        UserAccount author = user(authorId, "Trần Minh", "user-avatars/minh.png");
        ForumPost post = post(postId, author, "Chia sẻ kinh nghiệm", false, ForumPostStatus.APPROVED);

        when(postRepository.findByIdAndDeletedAtIsNull(postId)).thenReturn(Optional.of(post));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/minh.png"))
                .thenReturn("https://minio.local/minh.png");
        when(postRepository.countByAuthor_IdAndStatusAndDeletedAtIsNullAndAnonymousFalse(
                authorId, ForumPostStatus.APPROVED)).thenReturn(7L);
        when(commentRepository.countVisiblePublicByAuthor(authorId)).thenReturn(19L);

        ForumAuthorProfileResponse profile = service.authorProfile(postId, viewerId);

        assertThat(profile.anonymous()).isFalse();
        assertThat(profile.userId()).isEqualTo(authorId);
        assertThat(profile.fullName()).isEqualTo("Trần Minh");
        assertThat(profile.avatarUrl()).isEqualTo("https://minio.local/minh.png");
        assertThat(profile.approvedPostCount()).isEqualTo(7L);
        assertThat(profile.visibleCommentCount()).isEqualTo(19L);
    }

    @Test
    void authorProfileHidesIdentityAvatarAndStatsForAnonymousPost() {
        UUID viewerId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();
        UserAccount author = user(authorId, "Tên Thật Bí Mật", "user-avatars/secret.png");
        ForumPost post = post(postId, author, "Tâm sự ẩn danh", true, ForumPostStatus.APPROVED);

        when(postRepository.findByIdAndDeletedAtIsNull(postId)).thenReturn(Optional.of(post));
        when(aliasService.postAuthorAliases(List.of(post))).thenReturn(Map.of(postId, "Cáo Bạc #12"));

        ForumAuthorProfileResponse profile = service.authorProfile(postId, viewerId);

        assertThat(profile.anonymous()).isTrue();
        assertThat(profile.displayName()).isEqualTo("Cáo Bạc #12");
        assertThat(profile.userId()).isNull();
        assertThat(profile.fullName()).isNull();
        assertThat(profile.avatarUrl()).isNull();
        assertThat(profile.approvedPostCount()).isNull();
        assertThat(profile.visibleCommentCount()).isNull();
        verify(userProfileImageService, never()).resolveAvatarUrl(anyString());
        verify(postRepository, never()).countByAuthor_IdAndStatusAndDeletedAtIsNullAndAnonymousFalse(any(), any());
        verify(commentRepository, never()).countVisiblePublicByAuthor(any());
    }

    @Test
    void authorProfileReturnsNotFoundForPendingPostViewedByOthers() {
        UUID viewerId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();
        ForumPost post = post(postId, user(authorId, "An", null), "Chờ duyệt", false, ForumPostStatus.PENDING_REVIEW);

        when(postRepository.findByIdAndDeletedAtIsNull(postId)).thenReturn(Optional.of(post));

        assertThatThrownBy(() -> service.authorProfile(postId, viewerId))
                .isInstanceOfSatisfying(ApiException.class, ex ->
                        assertThat(ex.getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    private static UserAccount user(UUID id, String fullName, String avatarUrl) {
        UserAccount user = new UserAccount();
        user.setId(id);
        user.setFullName(fullName);
        user.setAvatarUrl(avatarUrl);
        return user;
    }

    private static ForumPost post(
            UUID id,
            UserAccount author,
            String title,
            boolean anonymous,
            ForumPostStatus status) {
        ForumPost post = new ForumPost();
        post.setId(id);
        post.setAuthor(author);
        post.setTitle(title);
        post.setContent("{\"type\":\"doc\",\"content\":[{\"type\":\"paragraph\",\"content\":[{\"type\":\"text\",\"text\":\"Hello\"}]}]}");
        post.setTopics(List.of("java"));
        post.setAnonymous(anonymous);
        post.setStatus(status);
        post.setCreatedAt(Instant.parse("2026-12-05T10:00:00Z"));
        post.setUpdatedAt(Instant.parse("2026-12-05T10:00:00Z"));
        return post;
    }
}
