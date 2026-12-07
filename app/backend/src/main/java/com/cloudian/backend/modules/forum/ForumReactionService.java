package com.cloudian.backend.modules.forum;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.CommentStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReactionType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Comment;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.modules.forum.dto.ForumReactionSummaryResponse;
import com.cloudian.backend.repositories.CommentReactionRepository;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.ForumReactionStats;
import com.cloudian.backend.repositories.PostReactionRepository;

import lombok.RequiredArgsConstructor;

/** Like/dislike bài và bình luận; mỗi người một reaction trên mỗi nội dung */
@Service
@RequiredArgsConstructor
public class ForumReactionService {

    private final ForumPostRepository postRepository;
    private final CommentRepository commentRepository;
    private final PostReactionRepository postReactionRepository;
    private final CommentReactionRepository commentReactionRepository;

    @Transactional
    public ForumReactionSummaryResponse reactToPost(UUID postId, UUID userId, ReactionType reaction) {
        findApprovedPost(postId);
        postReactionRepository.upsert(postId, userId, reaction.name());
        return postSummary(postId, userId);
    }

    @Transactional
    public ForumReactionSummaryResponse removePostReaction(UUID postId, UUID userId) {
        findApprovedPost(postId);
        postReactionRepository.deleteReaction(postId, userId);
        return postSummary(postId, userId);
    }

    @Transactional
    public ForumReactionSummaryResponse reactToComment(UUID commentId, UUID userId, ReactionType reaction) {
        findReactableComment(commentId);
        commentReactionRepository.upsert(commentId, userId, reaction.name());
        return commentSummaries(List.of(commentId), userId).get(commentId);
    }

    @Transactional
    public ForumReactionSummaryResponse removeCommentReaction(UUID commentId, UUID userId) {
        findReactableComment(commentId);
        commentReactionRepository.deleteReaction(commentId, userId);
        return commentSummaries(List.of(commentId), userId).get(commentId);
    }

    /** Reaction của một bài */
    @Transactional(readOnly = true)
    public ForumReactionSummaryResponse postSummary(UUID postId, UUID viewerId) {
        return postReactionRepository.findStats(List.of(postId), viewerId).stream()
                .findFirst()
                .map(ForumReactionService::toSummary)
                .orElse(ForumReactionSummaryResponse.EMPTY);
    }

    /** Reaction của nhiều bài trong một query; bài chưa có reaction trả EMPTY */
    @Transactional(readOnly = true)
    public Map<UUID, ForumReactionSummaryResponse> postSummaries(Collection<UUID> postIds, UUID viewerId) {
        if (postIds == null || postIds.isEmpty()) {
            return Map.of();
        }
        Map<UUID, ForumReactionSummaryResponse> found = postReactionRepository.findStats(postIds, viewerId)
                .stream()
                .collect(Collectors.toMap(ForumReactionStats::getTargetId, ForumReactionService::toSummary));
        return postIds.stream()
                .distinct()
                .collect(Collectors.toMap(id -> id, id -> found.getOrDefault(id, ForumReactionSummaryResponse.EMPTY)));
    }

    /** Reaction của nhiều bình luận trong một query; bình luận chưa có reaction trả EMPTY */
    @Transactional(readOnly = true)
    public Map<UUID, ForumReactionSummaryResponse> commentSummaries(Collection<UUID> commentIds, UUID viewerId) {
        if (commentIds.isEmpty()) {
            return Map.of();
        }
        Map<UUID, ForumReactionSummaryResponse> found = commentReactionRepository.findStats(commentIds, viewerId)
                .stream()
                .collect(Collectors.toMap(ForumReactionStats::getTargetId, ForumReactionService::toSummary));
        return commentIds.stream()
                .distinct()
                .collect(Collectors.toMap(id -> id, id -> found.getOrDefault(id, ForumReactionSummaryResponse.EMPTY)));
    }

    private ForumPost findApprovedPost(UUID postId) {
        return postRepository.findByIdAndDeletedAtIsNull(postId)
                .filter(post -> post.getStatus() == ForumPostStatus.APPROVED)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Post not found."));
    }

    /** Bình luận còn hiện, thuộc bài đã duyệt chưa xoá */
    private Comment findReactableComment(UUID commentId) {
        return commentRepository.findById(commentId)
                .filter(comment -> comment.getDeletedAt() == null && comment.getStatus() == CommentStatus.VISIBLE)
                .filter(comment -> {
                    ForumPost post = comment.getForumPost();
                    return post.getDeletedAt() == null && post.getStatus() == ForumPostStatus.APPROVED;
                })
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Comment not found."));
    }

    private static ForumReactionSummaryResponse toSummary(ForumReactionStats stats) {
        String mine = stats.getMyReaction();
        return new ForumReactionSummaryResponse(
                stats.getLikeCount() == null ? 0 : stats.getLikeCount(),
                stats.getDislikeCount() == null ? 0 : stats.getDislikeCount(),
                mine == null ? null : ReactionType.valueOf(mine));
    }
}
