package com.cloudian.backend.modules.forum;

import java.util.List;
import java.util.UUID;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forum.dto.AdminForumPostDetailResponse;
import com.cloudian.backend.modules.forum.dto.AdminForumPostListRequest;
import com.cloudian.backend.modules.forum.dto.AdminForumPostPageResponse;
import com.cloudian.backend.modules.forum.dto.ForumPostStatusCountResponse;
import com.cloudian.backend.modules.forum.dto.ModerateForumPostRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/forum/posts")
@RequiredArgsConstructor
public class AdminForumPostController {

    private final ForumModerationService moderationService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public AdminForumPostPageResponse list(@Valid @ModelAttribute AdminForumPostListRequest request) {
        return moderationService.list(request);
    }

    @GetMapping("/status-counts")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ForumPostStatusCountResponse> countByStatus() {
        return moderationService.countByStatus();
    }

    @GetMapping("/{postId}")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminForumPostDetailResponse get(@PathVariable("postId") UUID postId) {
        return moderationService.get(postId);
    }

    @PostMapping("/{postId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminForumPostDetailResponse approve(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId) {
        return moderationService.approve(postId, principal.getUserId());
    }

    @PostMapping("/{postId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminForumPostDetailResponse reject(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId,
            @Valid @RequestBody ModerateForumPostRequest request) {
        return moderationService.reject(postId, principal.getUserId(), request.reason());
    }

    @PostMapping("/{postId}/remove")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminForumPostDetailResponse remove(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("postId") UUID postId,
            @Valid @RequestBody ModerateForumPostRequest request) {
        return moderationService.remove(postId, principal.getUserId(), request.reason());
    }
}
