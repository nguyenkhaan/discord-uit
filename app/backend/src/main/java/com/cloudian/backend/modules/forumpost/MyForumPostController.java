package com.cloudian.backend.modules.forumpost;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forumpost.dto.MyForumPostListRequest;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostPageResponse;
import com.cloudian.backend.modules.forumpost.dto.MyForumPostResponse;
import com.cloudian.backend.modules.forumpost.dto.UpdateMyForumPostRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/me/forum-posts")
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class MyForumPostController {

    private final MyForumPostService myForumPostService;

    @GetMapping
    public MyForumPostPageResponse listMyPosts(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @ModelAttribute MyForumPostListRequest request) {
        return myForumPostService.listMyPosts(principal.getUserId(), request);
    }

    @PatchMapping("/{postId}")
    public MyForumPostResponse updateMyPost(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable UUID postId,
            @Valid @RequestBody UpdateMyForumPostRequest request) {
        return myForumPostService.updateMyPost(principal.getUserId(), postId, request);
    }

    @DeleteMapping("/{postId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyPost(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable UUID postId) {
        myForumPostService.deleteMyPost(principal.getUserId(), postId);
    }
}
