package com.cloudian.backend.modules.forum;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forum.dto.AdminForumPostDetailResponse;
import com.cloudian.backend.modules.forum.dto.AdminForumPostListRequest;
import com.cloudian.backend.modules.forum.dto.AdminForumPostPageResponse;
import com.cloudian.backend.modules.forum.dto.AdminForumPostResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostStatusCountResponse;
import com.cloudian.backend.modules.notification.NotificationService;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import lombok.RequiredArgsConstructor;

/** Admin duyệt, từ chối, gỡ bài diễn đàn */
@Service
@RequiredArgsConstructor
public class ForumModerationService {

    private static final int MAX_REASON_LENGTH = 1_000;
    private static final String POST_NOT_FOUND = "Post not found.";

    private final ForumPostRepository postRepository;
    private final UserAccountRepository userAccountRepository;
    private final AnonymousAliasService aliasService;
    private final NotificationService notificationService;
    private final ForumMediaService mediaService;

    @Transactional(readOnly = true)
    public AdminForumPostPageResponse list(AdminForumPostListRequest request) {
        Page<ForumPost> page = postRepository.searchForAdmin(
                request.status() == null ? "" : request.status().name(),
                escapeLike(request.q()),
                PageRequest.of(request.page(), request.size()));

        List<AdminForumPostResponse> items = toResponses(page.getContent());
        return new AdminForumPostPageResponse(
                items, page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    /** Số bài theo từng trạng thái, trạng thái không có bài trả 0 */
    @Transactional(readOnly = true)
    public List<ForumPostStatusCountResponse> countByStatus() {
        Map<String, Long> counts = postRepository.countByStatus().stream()
                .collect(Collectors.toMap(
                        ForumPostRepository.StatusCount::getStatus,
                        ForumPostRepository.StatusCount::getPostCount));
        return Arrays.stream(ForumPostStatus.values())
                .map(status -> new ForumPostStatusCountResponse(status, counts.getOrDefault(status.name(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminForumPostDetailResponse get(UUID postId) {
        ForumPost post = postRepository.findByIdAndDeletedAtIsNull(postId)
                .orElseThrow(ForumModerationService::notFound);
        return new AdminForumPostDetailResponse(toResponses(List.of(post)).get(0), mediaService.contentWithUrls(post));
    }

    /** Duyệt bài chờ duyệt và báo cho tác giả */
    @Transactional
    public AdminForumPostDetailResponse approve(UUID postId, UUID adminUserId) {
        ForumPost post = lockPost(postId);
        requireStatus(post, ForumPostStatus.PENDING_REVIEW);
        UserAccount admin = userAccountRepository.getReferenceById(adminUserId);
        decide(post, admin, ForumPostStatus.APPROVED, null);

        notificationService.createForumPostApprovedNotification(admin, post.getAuthor(), post.getId(), post.getTitle());
        return detail(post);
    }

    /** Từ chối bài chờ duyệt; tác giả sửa rồi gửi lại được */
    @Transactional
    public AdminForumPostDetailResponse reject(UUID postId, UUID adminUserId, String reason) {
        String normalizedReason = requireReason(reason);
        ForumPost post = lockPost(postId);
        requireStatus(post, ForumPostStatus.PENDING_REVIEW);
        decide(post, userAccountRepository.getReferenceById(adminUserId), ForumPostStatus.REJECTED, normalizedReason);
        return detail(post);
    }

    /** Gỡ bài đã duyệt hoặc đang chờ; tác giả không sửa được nữa */
    @Transactional
    public AdminForumPostDetailResponse remove(UUID postId, UUID adminUserId, String reason) {
        String normalizedReason = requireReason(reason);
        ForumPost post = lockPost(postId);
        requireStatus(post, ForumPostStatus.APPROVED, ForumPostStatus.PENDING_REVIEW);
        decide(post, userAccountRepository.getReferenceById(adminUserId), ForumPostStatus.REMOVED, normalizedReason);
        return detail(post);
    }

    private static void decide(ForumPost post, UserAccount admin, ForumPostStatus status, String reason) {
        post.setStatus(status);
        post.setModeratedBy(admin);
        post.setModeratedAt(Instant.now());
        post.setModerationReason(reason);
    }

    private AdminForumPostDetailResponse detail(ForumPost post) {
        ForumPost saved = postRepository.saveAndFlush(post);
        return new AdminForumPostDetailResponse(toResponses(List.of(saved)).get(0), mediaService.contentWithUrls(saved));
    }

    private ForumPost lockPost(UUID postId) {
        return postRepository.findForUpdate(postId).orElseThrow(ForumModerationService::notFound);
    }

    /** Sai trạng thái (đã có admin khác xử lý) thì báo 409 */
    private static void requireStatus(ForumPost post, ForumPostStatus... allowed) {
        if (Stream.of(allowed).noneMatch(status -> status == post.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "This post is no longer in a state that allows this action.");
        }
    }

    private static String requireReason(String reason) {
        String value = reason == null ? "" : reason.strip();
        if (value.isEmpty() || value.length() > MAX_REASON_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A reason is required.");
        }
        return value;
    }

    /** Tên tác giả, biệt danh cho bài ẩn danh và tên admin đã xử lý, lấy cho cả trang */
    private List<AdminForumPostResponse> toResponses(List<ForumPost> posts) {
        Set<UUID> userIds = posts.stream()
                .flatMap(post -> Stream.of(
                        post.isAnonymous() ? null : post.getAuthor().getId(),
                        post.getModeratedBy() == null ? null : post.getModeratedBy().getId()))
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        Map<UUID, String> names = userIds.isEmpty()
                ? Map.of()
                : userAccountRepository.findAllById(userIds).stream()
                        .collect(Collectors.toMap(UserAccount::getId, user -> nullToEmpty(user.getFullName())));
        Map<UUID, String> aliases = aliasService.postAuthorAliases(posts);

        return posts.stream()
                .map(post -> new AdminForumPostResponse(
                        post.getId(),
                        post.getTitle(),
                        ForumContent.excerpt(post.getContent()),
                        post.getTopics(),
                        post.isAnonymous(),
                        post.isAnonymous()
                                ? aliases.getOrDefault(post.getId(), ForumPostService.ANONYMOUS_NAME)
                                : names.get(post.getAuthor().getId()),
                        post.getStatus(),
                        post.getModeratedBy() == null ? null : names.get(post.getModeratedBy().getId()),
                        post.getModeratedAt(),
                        post.getModerationReason(),
                        post.getCreatedAt(),
                        post.getUpdatedAt()))
                .toList();
    }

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
