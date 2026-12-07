package com.cloudian.backend.modules.forum;

import java.time.Instant;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forum.dto.CreateForumPostRequest;
import com.cloudian.backend.modules.forum.dto.ForumAuthorProfileResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostListRequest;
import com.cloudian.backend.modules.forum.dto.ForumPostPageResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostStatusCountResponse;
import com.cloudian.backend.modules.forum.dto.ForumReactionSummaryResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostSummaryResponse;
import com.cloudian.backend.modules.forum.dto.ForumTopicCountResponse;
import com.cloudian.backend.modules.forum.dto.MyForumPostPageResponse;
import com.cloudian.backend.modules.forum.dto.MyForumPostResponse;
import com.cloudian.backend.modules.forum.dto.UpdateForumPostRequest;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.CommentRepository.PostCommentStats;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

/** Đăng, sửa, xoá bài và đọc bài công khai / bài của tôi */
@Service
public class ForumPostService {

    private static final Logger LOGGER = LoggerFactory.getLogger(ForumPostService.class);

    /** Tên hiển thị thay cho tác giả của bài ẩn danh */
    public static final String ANONYMOUS_NAME = "Ẩn danh";

    private static final String POST_NOT_FOUND = "Post not found.";
    private static final String POST_REMOVED = "Removed posts cannot be edited.";

    private final ForumPostRepository postRepository;
    private final UserAccountRepository userAccountRepository;
    private final CommentRepository commentRepository;
    private final AnonymousAliasService aliasService;
    private final ForumReactionService reactionService;
    private final ForumMediaService mediaService;
    private final UserProfileImageService userProfileImageService;

    public ForumPostService(
            ForumPostRepository postRepository,
            UserAccountRepository userAccountRepository,
            CommentRepository commentRepository,
            AnonymousAliasService aliasService,
            ForumReactionService reactionService,
            ForumMediaService mediaService) {
        this(
                postRepository,
                userAccountRepository,
                commentRepository,
                aliasService,
                reactionService,
                mediaService,
                null);
    }

    @Autowired
    public ForumPostService(
            ForumPostRepository postRepository,
            UserAccountRepository userAccountRepository,
            CommentRepository commentRepository,
            AnonymousAliasService aliasService,
            ForumReactionService reactionService,
            ForumMediaService mediaService,
            UserProfileImageService userProfileImageService) {
        this.postRepository = postRepository;
        this.userAccountRepository = userAccountRepository;
        this.commentRepository = commentRepository;
        this.aliasService = aliasService;
        this.reactionService = reactionService;
        this.mediaService = mediaService;
        this.userProfileImageService = userProfileImageService;
    }

    private static final int MAX_POPULAR_TOPICS = 20;

    /** Bài mới luôn chờ duyệt */
    @Transactional
    public ForumPostResponse create(UUID authorUserId, CreateForumPostRequest request) {
        ForumPost post = new ForumPost();
        post.setAuthor(userAccountRepository.getReferenceById(authorUserId));
        post.setTitle(normalizeTitle(request.title()));
        ForumContent.validate(request.content());
        post.setContent(request.content());
        post.setTopics(ForumTopicNormalizer.normalizeForWrite(request.topics()));
        post.setAnonymous(Boolean.TRUE.equals(request.anonymous()));
        post.setStatus(ForumPostStatus.PENDING_REVIEW);

        ForumPost saved = postRepository.saveAndFlush(post);
        mediaService.attach(saved, authorUserId, request.coverMediaId(), request.content());
        // Bài ẩn danh: tác giả có biệt danh riêng trong bài, dùng chung cho bình luận sau này
        String authorName = saved.isAnonymous()
                ? aliasService.createForNewPost(saved.getId(), authorUserId)
                : authorName(saved);
        return toDetail(saved, authorUserId, authorName, ForumReactionSummaryResponse.EMPTY);
    }

    /** Chỉ tác giả sửa; sửa xong quay lại chờ duyệt và ẩn khỏi trang công khai */
    @Transactional
    public ForumPostResponse update(UUID postId, UUID currentUserId, UpdateForumPostRequest request) {
        ForumPost post = findOwnPost(postId, currentUserId);
        if (post.getStatus() == ForumPostStatus.REMOVED) {
            throw new ApiException(HttpStatus.CONFLICT, POST_REMOVED);
        }
        post.setTitle(normalizeTitle(request.title()));
        ForumContent.validate(request.content());
        post.setContent(request.content());
        post.setTopics(ForumTopicNormalizer.normalizeForWrite(request.topics()));
        resetReview(post);

        ForumPost saved = postRepository.saveAndFlush(post);
        mediaService.attach(saved, currentUserId, request.coverMediaId(), request.content());
        return toDetail(saved, currentUserId, authorName(saved), reactionService.postSummary(postId, currentUserId));
    }

    /** Chỉ tác giả xoá; xoá mềm */
    @Transactional
    public void delete(UUID postId, UUID currentUserId) {
        ForumPost post = findOwnPost(postId, currentUserId);
        post.setDeletedAt(Instant.now());
    }

    /** Bài đã duyệt; tác giả xem được cả bài chưa duyệt của mình */
    @Transactional(readOnly = true)
    public ForumPostResponse get(UUID postId, UUID currentUserId) {
        ForumPost post = postRepository.findByIdAndDeletedAtIsNull(postId)
                .orElseThrow(ForumPostService::notFound);
        boolean mine = isAuthor(post, currentUserId);
        if (!mine && post.getStatus() != ForumPostStatus.APPROVED) {
            throw notFound();
        }
        return toDetail(post, currentUserId, authorName(post), reactionService.postSummary(postId, currentUserId));
    }

    /** Danh sách công khai theo cách sắp xếp đã chọn */
    @Transactional(readOnly = true)
    public ForumPostPageResponse search(UUID currentUserId, ForumPostListRequest request) {
        List<String> topics = ForumTopicNormalizer.normalizeForSearch(request.topics());
        Page<ForumPost> page = postRepository.searchApproved(
                escapeLike(request.q()),
                ForumTopicNormalizer.toPostgresArray(topics),
                request.sort().name(),
                Boolean.TRUE.equals(request.unanswered()),
                PageRequest.of(request.page(), request.size()));

        Map<UUID, UserAccount> authors = authorsById(page.getContent());
        Map<UUID, String> aliases = aliasService.postAuthorAliases(page.getContent());
        Map<UUID, PostCommentStats> stats = commentStats(page.getContent());
        List<UUID> postIds = page.getContent().stream().map(ForumPost::getId).toList();
        Map<UUID, ForumReactionSummaryResponse> reactions = reactionService.postSummaries(postIds, currentUserId);
        List<ForumPostSummaryResponse> items = page.getContent().stream()
                .map(post -> {
                    PostCommentStats postStats = stats.get(post.getId());
                    UserAccount author = post.isAnonymous() ? null : authors.get(post.getAuthor().getId());
                    return new ForumPostSummaryResponse(
                            post.getId(),
                            post.getTitle(),
                            ForumContent.excerpt(post.getContent()),
                            post.getTopics(),
                            post.isAnonymous(),
                            post.isAnonymous()
                                    ? aliases.getOrDefault(post.getId(), ANONYMOUS_NAME)
                                    : (author == null ? null : nullToEmpty(author.getFullName())),
                            author == null ? null : resolveAvatarUrl(author.getAvatarUrl()),
                            isAuthor(post, currentUserId),
                            postStats == null ? 0 : postStats.getCommentCount(),
                            lastActivity(post.getCreatedAt(), postStats),
                            post.getCreatedAt(), mediaService.coverUrl(post),
                            ForumContent.coverPosition(post.getContent()),
                            reactions.getOrDefault(post.getId(), ForumReactionSummaryResponse.EMPTY));
                })
                .toList();

        return new ForumPostPageResponse(
                items, page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    /** Chủ đề phổ biến, nhiều bài nhất trước */
    @Transactional(readOnly = true)
    public List<ForumTopicCountResponse> popularTopics(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, MAX_POPULAR_TOPICS));
        return postRepository.findPopularTopics(safeLimit).stream()
                .map(topic -> new ForumTopicCountResponse(topic.getTopic(), topic.getPostCount()))
                .toList();
    }

    /** Bài của tôi ở mọi trạng thái, sửa gần nhất trước */
    @Transactional(readOnly = true)
    public MyForumPostPageResponse listMine(UUID currentUserId, ForumPostListRequest request) {
        Page<ForumPost> page = postRepository.findByAuthor_IdAndDeletedAtIsNull(
                currentUserId,
                PageRequest.of(
                        request.page(),
                        request.size(),
                        Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id"))));

        List<MyForumPostResponse> items = page.getContent().stream()
                .map(post -> new MyForumPostResponse(
                        post.getId(),
                        post.getTitle(),
                        ForumContent.excerpt(post.getContent()),
                        post.getTopics(),
                        post.isAnonymous(),
                        post.getStatus(),
                        post.getModerationReason(),
                        post.getCreatedAt(),
                        post.getUpdatedAt()))
                .toList();

        return new MyForumPostPageResponse(
                items, page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    /** Đếm bài chưa xoá của người dùng hiện tại theo từng trạng thái */
    @Transactional(readOnly = true)
    public List<ForumPostStatusCountResponse> myStatusCounts(UUID currentUserId) {
        Map<ForumPostStatus, Long> counts = new EnumMap<>(ForumPostStatus.class);
        for (ForumPostRepository.StatusCount row : postRepository.countByAuthorStatus(currentUserId)) {
            if (row.getStatus() != null) {
                counts.put(ForumPostStatus.valueOf(row.getStatus()), row.getPostCount());
            }
        }
        return Arrays.stream(ForumPostStatus.values())
                .map(status -> new ForumPostStatusCountResponse(status, counts.getOrDefault(status, 0L)))
                .toList();
    }

    /** Hồ sơ tác giả công khai của bài viết; bài ẩn danh tuyệt đối không trả userId, avatar hay thống kê */
    @Transactional(readOnly = true)
    public ForumAuthorProfileResponse authorProfile(UUID postId, UUID currentUserId) {
        ForumPost post = postRepository.findByIdAndDeletedAtIsNull(postId)
                .orElseThrow(ForumPostService::notFound);
        boolean mine = isAuthor(post, currentUserId);
        if (!mine && post.getStatus() != ForumPostStatus.APPROVED) {
            throw notFound();
        }
        if (post.isAnonymous()) {
            return ForumAuthorProfileResponse.anonymousProfile(authorName(post));
        }

        UserAccount author = post.getAuthor();
        UUID authorId = author.getId();
        String fullName = nullToEmpty(author.getFullName());
        String avatarUrl = resolveAvatarUrl(author.getAvatarUrl());
        long approvedPostCount = postRepository.countByAuthor_IdAndStatusAndDeletedAtIsNullAndAnonymousFalse(
                authorId, ForumPostStatus.APPROVED);
        long visibleCommentCount = commentRepository.countVisiblePublicByAuthor(authorId);
        return ForumAuthorProfileResponse.publicProfile(
                authorId, fullName, avatarUrl, approvedPostCount, visibleCommentCount);
    }

    private String resolveAvatarUrl(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign avatar URL for {}", objectKey, exception);
            return null;
        }
    }

    private ForumPost findOwnPost(UUID postId, UUID currentUserId) {
        ForumPost post = postRepository.findByIdAndDeletedAtIsNull(postId)
                .orElseThrow(ForumPostService::notFound);
        // Không phải tác giả thì báo không tìm thấy, tránh lộ bài chưa duyệt
        if (!isAuthor(post, currentUserId)) {
            throw notFound();
        }
        return post;
    }

    /** Nội dung mới cần duyệt lại; bỏ kết quả duyệt và đề xuất AI cũ */
    private static void resetReview(ForumPost post) {
        post.setStatus(ForumPostStatus.PENDING_REVIEW);
        post.setAiRecommendation(null);
        post.setAiConfidence(null);
        post.setModeratedBy(null);
        post.setModeratedAt(null);
        post.setModerationReason(null);
    }

    private ForumPostResponse toDetail(
            ForumPost post, UUID currentUserId, String authorName, ForumReactionSummaryResponse reactions) {
        boolean mine = isAuthor(post, currentUserId);
        return new ForumPostResponse(
                post.getId(),
                post.getTitle(),
                mediaService.contentWithUrls(post),
                post.getTopics(),
                post.isAnonymous(),
                authorName,
                mine,
                mine ? post.getStatus() : null,
                mine ? post.getModerationReason() : null,
                post.getCreatedAt(),
                post.getUpdatedAt(),
                reactions, mediaService.coverUrl(post), mediaService.coverMediaId(post));
    }

    /** Bài ẩn danh trả biệt danh trong bài, không bao giờ trả tên thật */
    private String authorName(ForumPost post) {
        if (post.isAnonymous()) {
            return aliasService.postAuthorAliases(List.of(post)).getOrDefault(post.getId(), ANONYMOUS_NAME);
        }
        return userAccountRepository.findById(post.getAuthor().getId())
                .map(UserAccount::getFullName)
                .orElse(null);
    }

    /** Lấy thông tin tác giả của cả trang trong 1 query */
    private Map<UUID, UserAccount> authorsById(List<ForumPost> posts) {
        Set<UUID> authorIds = posts.stream()
                .filter(post -> !post.isAnonymous())
                .map(post -> post.getAuthor().getId())
                .collect(Collectors.toSet());
        if (authorIds.isEmpty()) {
            return Map.of();
        }
        return userAccountRepository.findAllById(authorIds).stream()
                .collect(Collectors.toMap(UserAccount::getId, user -> user, (a, b) -> a));
    }

    /** Số bình luận và lúc bình luận gần nhất của cả trang trong 1 query */
    private Map<UUID, PostCommentStats> commentStats(List<ForumPost> posts) {
        if (posts.isEmpty()) {
            return Map.of();
        }
        return commentRepository.findStats(posts.stream().map(ForumPost::getId).toList()).stream()
                .collect(Collectors.toMap(PostCommentStats::getPostId, stat -> stat));
    }

    private static Instant lastActivity(Instant createdAt, PostCommentStats stats) {
        if (stats == null || stats.getLastCommentAt() == null || createdAt == null) {
            return createdAt;
        }
        return stats.getLastCommentAt().isAfter(createdAt) ? stats.getLastCommentAt() : createdAt;
    }

    private static boolean isAuthor(ForumPost post, UUID currentUserId) {
        return currentUserId != null && currentUserId.equals(post.getAuthor().getId());
    }

    private static String normalizeTitle(String title) {
        String value = title == null ? "" : title.strip().replaceAll("\\s+", " ");
        if (value.isEmpty() || value.length() > 200) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid post title.");
        }
        return value;
    }

    /** Escape ký tự đặc biệt của LIKE */
    private static String escapeLike(String keyword) {
        return keyword.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, POST_NOT_FOUND);
    }
}
