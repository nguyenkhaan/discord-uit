package com.cloudian.backend.modules.forum;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.forum.dto.ForumIdentityRevealRequest;
import com.cloudian.backend.modules.forum.dto.ForumIdentityRevealResponse;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/forum/identity-reveals")
@RequiredArgsConstructor
public class AdminForumIdentityController {

    private final ForumIdentityRevealService identityRevealService;

    /** Xem danh tính tác giả ẩn danh; không cho trình duyệt lưu cache */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ForumIdentityRevealResponse> reveal(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ForumIdentityRevealRequest request) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(identityRevealService.reveal(principal.getUserId(), request));
    }
}
