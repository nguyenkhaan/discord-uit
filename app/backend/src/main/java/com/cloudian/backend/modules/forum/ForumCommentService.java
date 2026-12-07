package com.cloudian.backend.modules.forum;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.CommentStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.Comment;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forum.dto.CreateForumCommentRequest;
import com.cloudian.backend.modules.forum.dto.ForumCommentListResponse;
import com.cloudian.backend.modules.forum.dto.ForumCommentResponse;
import com.cloudian.backend.modules.forum.dto.ForumReactionSummaryResponse;
import com.cloudian.backend.modules.forum.dto.UpdateForumCommentRequest;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

/** Bình luận và trả lời bình luận trên bài đã duyệt */
@Service
public class ForumCommentService {

    private static final Logger LOGGER = LoggerFactory.getLogger(ForumCommentService.class);

    /** Số bình luận tối đa tải một lần cho một bài */
    public static final int MAX_THREAD_SIZE = 500;

    /** Tên thật, avatar thật và biệt danh theo userId */
    private record AuthorNames(
            Map<UUID, String> fullNames,
            Map<UUID, String> avatarUrls,
            Map<UUID, String> aliases) {
    }

    private static final Duration EDIT_THRESHOLD = Duration.ofSeconds(2);
    private static final String POST_NOT_FOUND = "Post not found.";
    private static final String COMMENT_NOT_FOUND = "Comment not found.";

    private final ForumPostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserAccountRepository userAccountRepository;
    private final AnonymousAliasService aliasService;
    private final ForumReactionService reactionService;
    private final UserProfileImageService userProfileImageService;

    public ForumCommentService(
            ForumPostRepository postRepository,
            CommentRepository commentRepository,
            UserAccountRepository userAccountRepository,
            AnonymousAliasService aliasService,
            ForumReactionService reactionService) {
        this(postRepository, commentRepository, userAccountRepository, aliasService, reactionService, null);
    }

    @Autowired
    public ForumCommentService(
            ForumPostRepository postRepository,
            CommentRepository commentRepository,
            UserAccountRepository userAccountRepository,
            AnonymousAliasService aliasService,
            ForumReactionService reactionService,
            UserProfileImageService userProfileImageService) {
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.userAccountRepository = userAccountRepository;
        this.aliasService = aliasService;
        this.reactionService = reactionService;
        this.userProfileImageService = userProfileImageService;
    }

    @Transactional(readOnly = true)
    public ForumCommentListResponse list(UUID postId, UUID viewerId) {
        ForumPost post = findApprovedPost(postId);
        List<Comment> comments = commentRepository.findThread(postId, PageRequest.of(0, MAX_THREAD_SIZE));

        AuthorNames names = authorNames(post, comments);
        Map<UUID, ForumReactionSummaryResponse> reactions = reactionService.commentSummaries(
                comments.stream().filter(ForumCommentService::isVisible).map(Comment::getId).toList(), viewerId);
        List<ForumCommentResponse> items = comments.stream()
                .map(comment -> toResponse(comment, post, viewerId, names,
                        reactions.getOrDefault(comment.getId(), ForumReactionSummaryResponse.EMPTY)))
                .toList();
        long visibleCount = items.stream().filter(item -> !item.deleted()).count();

        return new ForumCommentListResponse(items, visibleCount, mustBeAnonymous(post, viewerId));
    }

    /** Bình luận mới; đã ẩn danh trong bài thì bắt buộc ẩn danh tiếp */
    @Transactional
    public ForumCommentResponse create(UUID postId, UUID viewerId, CreateForumCommentRequest request) {
        ForumPost post = findApprovedPost(postId);
        Comment parent = request.parentId() == null ? null : findReplyTarget(postId, request.parentId());
        boolean anonymous = Boolean.TRUE.equals(request.anonymous()) || mustBeAnonymous(post, viewerId);

        Comment comment = new Comment();
        comment.setForumPost(post);
        comment.setParent(parent);
        comment.setAuthor(userAccountRepository.getReferenceById(viewerId));
        comment.setContent(ForumContent.commentDocument(request.content()));
        comment.setAnonymous(anonymous);
        comment.setStatus(CommentStatus.VISIBLE);
        Comment saved = commentRepository.saveAndFlush(comment);

        return toResponse(saved, post, viewerId, namesOf(postId, viewerId, anonymous),
                ForumReactionSummaryResponse.EMPTY);
    }

    /** Chỉ tác giả sửa bình luận còn hiện */
    @Transactional
    public ForumCommentResponse update(UUID commentId, UUID viewerId, UpdateForumCommentRequest request) {
        Comment comment = findOwnVisibleComment(commentId, viewerId);
        comment.setContent(ForumContent.commentDocument(request.content()));
        Comment saved = commentRepository.saveAndFlush(comment);

        ForumPost post = saved.getForumPost();
        return toResponse(saved, post, viewerId, namesOf(post.getId(), viewerId, saved.isAnonymous()),
                reactionService.commentSummaries(List.of(commentId), viewerId).get(commentId));
    }

    /** Chỉ tác giả xoá; xoá mềm, các trả lời vẫn giữ */
    @Transactional
    public void delete(UUID commentId, UUID viewerId) {
        Comment comment = findOwnVisibleComment(commentId, viewerId);
        comment.setDeletedAt(Instant.now());
    }

    /** Tác giả bài ẩn danh, hoặc đã từng bình luận ẩn danh trong bài */
    private boolean mustBeAnonymous(ForumPost post, UUID viewerId) {
        if (post.isAnonymous() && post.getAuthor().getId().equals(viewerId)) {
            return true;
        }
        return commentRepository.existsByForumPost_IdAndAuthor_IdAndAnonymousTrue(post.getId(), viewerId);
    }

    private ForumPost findApprovedPost(UUID postId) {
        return postRepository.findByIdAndDeletedAtIsNull(postId)
                .filter(post -> post.getStatus() == ForumPostStatus.APPROVED)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, POST_NOT_FOUND));
    }

    /** Bình luận được trả lời phải cùng bài và còn hiện */
    private Comment findReplyTarget(UUID postId, UUID parentId) {
        Comment parent = commentRepository.findById(parentId)
                .filter(comment -> comment.getForumPost().getId().equals(postId))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid reply target."));
        if (!isVisible(parent)) {
            throw new ApiException(HttpStatus.CONFLICT, "The comment you are replying to was removed.");
        }
        return parent;
    }

    private Comment findOwnVisibleComment(UUID commentId, UUID viewerId) {
        Comment comment = commentRepository.findById(commentId)
                .filter(item -> item.getAuthor().getId().equals(viewerId))
                .filter(ForumCommentService::isVisible)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, COMMENT_NOT_FOUND));
        if (comment.getForumPost().getDeletedAt() != null) {
            throw new ApiException(HttpStatus.NOT_FOUND, POST_NOT_FOUND);
        }
        return comment;
    }

    /** Tên hiển thị và avatar của một người cho một bình luận */
    private AuthorNames namesOf(UUID postId, UUID userId, boolean anonymous) {
        if (anonymous) {
            return new AuthorNames(Map.of(), Map.of(), Map.of(userId, aliasService.getOrCreate(postId, userId)));
        }
        UserAccount user = userAccountRepository.findById(userId).orElse(null);
        String name = user == null ? "" : nullToEmpty(user.getFullName());
        String avatar = user == null ? null : resolveAvatarUrl(user.getAvatarUrl());
        Map<UUID, String> avatars = avatar == null ? Map.of() : Map.of(userId, avatar);
        return new AuthorNames(Map.of(userId, name), avatars, Map.of());
    }

    /** Biệt danh cho bình luận ẩn danh, tên thật và avatar cho bình luận công khai */
    private AuthorNames authorNames(ForumPost post, List<Comment> comments) {
        Set<UUID> anonymousUsers = comments.stream()
                .filter(Comment::isAnonymous)
                .map(comment -> comment.getAuthor().getId())
                .collect(Collectors.toSet());
        Set<UUID> namedUsers = comments.stream()
                .filter(comment -> !comment.isAnonymous())
                .map(comment -> comment.getAuthor().getId())
                .collect(Collectors.toSet());

        Map<UUID, String> aliases = aliasService.aliasesInPost(post.getId(), anonymousUsers);
        if (namedUsers.isEmpty()) {
            return new AuthorNames(Map.of(), Map.of(), aliases);
        }
        List<UserAccount> accounts = userAccountRepository.findAllById(namedUsers);
        Map<UUID, String> fullNames = accounts.stream()
                .collect(Collectors.toMap(UserAccount::getId, user -> nullToEmpty(user.getFullName()), (a, b) -> a));
        Map<UUID, String> avatarUrls = new java.util.HashMap<>();
        for (UserAccount account : accounts) {
            String url = resolveAvatarUrl(account.getAvatarUrl());
            if (url != null) {
                avatarUrls.put(account.getId(), url);
            }
        }

        return new AuthorNames(fullNames, avatarUrls, aliases);
    }

    private ForumCommentResponse toResponse(
            Comment comment, ForumPost post, UUID viewerId, AuthorNames names,
            ForumReactionSummaryResponse reactions) {
        UUID authorId = comment.getAuthor().getId();
        UUID parentId = comment.getParent() == null ? null : comment.getParent().getId();
        if (!isVisible(comment)) {
            return new ForumCommentResponse(
                    comment.getId(), parentId, null, false, null, null, false, false, true, false,
                    comment.getCreatedAt(), ForumReactionSummaryResponse.EMPTY);
        }
        String authorName = comment.isAnonymous()
                ? names.aliases().getOrDefault(authorId, ForumPostService.ANONYMOUS_NAME)
                : names.fullNames().get(authorId);
        String authorAvatarUrl = comment.isAnonymous() ? null : names.avatarUrls().get(authorId);
        boolean edited = comment.getUpdatedAt() != null && comment.getCreatedAt() != null
                && Duration.between(comment.getCreatedAt(), comment.getUpdatedAt()).compareTo(EDIT_THRESHOLD) > 0;
        return new ForumCommentResponse(
                comment.getId(),
                parentId,
                ForumContent.commentText(comment.getContent()),
                comment.isAnonymous(),
                authorName,
                authorAvatarUrl,
                isMarkedAsPostAuthor(comment, post),
                authorId.equals(viewerId),
                false,
                edited,
                comment.getCreatedAt(),
                reactions);
    }

    /**
     * Nhãn "Tác giả": bình luận ẩn danh trên bài công khai không có nhãn,
     * nếu không sẽ lộ biệt danh là của tác giả bài
     */
    private static boolean isMarkedAsPostAuthor(Comment comment, ForumPost post) {
        boolean byAuthor = comment.getAuthor().getId().equals(post.getAuthor().getId());
        return byAuthor && (!comment.isAnonymous() || post.isAnonymous());
    }

    private static boolean isVisible(Comment comment) {
        return comment.getDeletedAt() == null && comment.getStatus() == CommentStatus.VISIBLE;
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

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
