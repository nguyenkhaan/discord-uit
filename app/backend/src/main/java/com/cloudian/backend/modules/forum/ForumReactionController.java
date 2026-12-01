package com.cloudian.backend.modules.forum;

import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forum.dto.ForumReactionRequest;
import com.cloudian.backend.modules.forum.dto.ForumReactionSummaryResponse;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/forum")
@RequiredArgsConstructor
public class ForumReactionController {

    private final ForumReactionService reactionService;

    @PutMapping("/posts/{postId}/reaction")
    public ForumReactionSummaryResponse reactToPost(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId,
            @Valid @RequestBody ForumReactionRequest request) {
        return reactionService.reactToPost(postId, principal.getUserId(), request.reaction());
    }

    @DeleteMapping("/posts/{postId}/reaction")
    public ForumReactionSummaryResponse removePostReaction(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId) {
        return reactionService.removePostReaction(postId, principal.getUserId());
    }

    @PutMapping("/comments/{commentId}/reaction")
    public ForumReactionSummaryResponse reactToComment(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("commentId") UUID commentId,
            @Valid @RequestBody ForumReactionRequest request) {
        return reactionService.reactToComment(commentId, principal.getUserId(), request.reaction());
    }

    @DeleteMapping("/comments/{commentId}/reaction")
    public ForumReactionSummaryResponse removeCommentReaction(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("commentId") UUID commentId) {
        return reactionService.removeCommentReaction(commentId, principal.getUserId());
    }
}
