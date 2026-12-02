package com.cloudian.backend.modules.forumpost;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostListRequest;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostPageResponse;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostResponse;
import com.cloudian.backend.modules.forumpost.dto.UpdateMyForumPostRequest;
import com.cloudian.backend.repositories.ForumPostRepository;

import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

@Service
@RequiredArgsConstructor
public class MyForumPostService {

    private static final String POST_NOT_FOUND = "Forum post not found.";
    private static final String REMOVED_POST_CANNOT_BE_EDITED = "A removed post cannot be edited.";

    private final ForumPostRepository forumPostRepository;
    private final JsonMapper objectMapper;

    @Transactional(readOnly = true)
    public MyForumPostPageResponse listMyPosts(UUID userId, MyForumPostListRequest request) {
        String keyword = request.keyword() == null ? "" : request.keyword().trim();
        String status = request.status() == null ? "" : request.status().name();

        Page<ForumPost> postPage = forumPostRepository.searchOwnedPosts(
                userId,
                keyword,
                status,
                PageRequest.of(request.page(), request.size()));

        List<MyForumPostResponse> posts = postPage.getContent().stream()
                .map(this::toResponse)
                .toList();

        return new MyForumPostPageResponse(
                posts,
                postPage.getNumber(),
                postPage.getSize(),
                postPage.getTotalElements(),
                postPage.getTotalPages());
    }

    @Transactional
    public MyForumPostResponse updateMyPost(
            UUID userId,
            UUID postId,
            UpdateMyForumPostRequest request) {
        ForumPost post = findOwnedPost(userId, postId);
        if (post.getStatus() == ForumPostStatus.REMOVED) {
            throw new ApiException(HttpStatus.CONFLICT, REMOVED_POST_CANNOT_BE_EDITED);
        }

        post.setTitle(request.title().trim());
        post.setContent(updateTextContent(post.getContent(), request.content().trim()));
        post.setTopics(request.topics());

        // Any content edit invalidates the previous moderation decision.
        post.setStatus(ForumPostStatus.PENDING_REVIEW);
        post.setModerationReason(null);
        post.setModeratedAt(null);
        post.setModeratedBy(null);
        post.setAiRecommendation(null);
        post.setAiConfidence(null);

        return toResponse(forumPostRepository.save(post));
    }

    @Transactional
    public void deleteMyPost(UUID userId, UUID postId) {
        ForumPost post = findOwnedPost(userId, postId);
        post.setDeletedAt(Instant.now());
        forumPostRepository.save(post);
    }

    private ForumPost findOwnedPost(UUID userId, UUID postId) {
        return forumPostRepository.findByIdAndAuthor_IdAndDeletedAtIsNull(postId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, POST_NOT_FOUND));
    }

    private MyForumPostResponse toResponse(ForumPost post) {
        List<String> topics = post.getTopics() == null ? List.of() : List.copyOf(post.getTopics());
        return new MyForumPostResponse(
                post.getId(),
                post.getTitle(),
                extractTextContent(post.getContent()),
                topics,
                post.isAnonymous(),
                post.getCreatedAt(),
                post.getUpdatedAt(),
                post.getStatus(),
                post.getModerationReason());
    }

    private String extractTextContent(String content) {
        if (content == null || content.isBlank()) {
            return "";
        }
        try {
            JsonNode root = objectMapper.readTree(content);
            if (root != null && root.isObject() && root.path("text").isTextual()) {
                return root.path("text").asText();
            }
            return root == null ? content : root.toPrettyString();
        } catch (JacksonException exception) {
            // Keep legacy/unstructured content editable instead of failing the whole list.
            return content;
        }
    }

    private String updateTextContent(String existingContent, String newText) {
        try {
            JsonNode parsed = existingContent == null || existingContent.isBlank()
                    ? objectMapper.createObjectNode()
                    : objectMapper.readTree(existingContent);
            ObjectNode object = parsed != null && parsed.isObject()
                    ? (ObjectNode) parsed
                    : objectMapper.createObjectNode();
            object.put("text", newText);
            return objectMapper.writeValueAsString(object);
        } catch (JacksonException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to update post content.");
        }
    }
}
