package com.cloudian.backend.modules.forum;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forum.dto.CreateForumCommentRequest;
import com.cloudian.backend.modules.forum.dto.ForumCommentListResponse;
import com.cloudian.backend.modules.forum.dto.ForumCommentResponse;
import com.cloudian.backend.modules.forum.dto.UpdateForumCommentRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/forum")
@RequiredArgsConstructor
public class ForumCommentController {

    private final ForumCommentService commentService;

    /** Bình luận của bài đã duyệt, cũ đến mới */
    @GetMapping("/posts/{postId}/comments")
    public ForumCommentListResponse list(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId) {
        return commentService.list(postId, principal.getUserId());
    }

    /** Bình luận hoặc trả lời (parentId) */
    @PostMapping("/posts/{postId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public ForumCommentResponse create(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId,
            @Valid @RequestBody CreateForumCommentRequest request) {
        return commentService.create(postId, principal.getUserId(), request);
    }

    @PutMapping("/comments/{commentId}")
    public ForumCommentResponse update(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("commentId") UUID commentId,
            @Valid @RequestBody UpdateForumCommentRequest request) {
        return commentService.update(commentId, principal.getUserId(), request);
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("commentId") UUID commentId) {
        commentService.delete(commentId, principal.getUserId());
    }
}
