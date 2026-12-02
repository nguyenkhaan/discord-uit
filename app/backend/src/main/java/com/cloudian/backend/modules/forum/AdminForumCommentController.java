package com.cloudian.backend.modules.forum;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forum.dto.ModerateForumPostRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/forum/comments")
@RequiredArgsConstructor
public class AdminForumCommentController {

    private final ForumCommentModerationService commentModerationService;

    /** Gỡ bình luận; lý do bắt buộc, được ghi vào audit_log */
    @PostMapping("/{commentId}/remove")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("commentId") UUID commentId,
            @Valid @RequestBody ModerateForumPostRequest request) {
        commentModerationService.remove(commentId, principal.getUserId(), request.reason());
    }
}
