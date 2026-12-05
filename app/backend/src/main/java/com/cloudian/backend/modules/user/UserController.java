package com.cloudian.backend.modules.user;

import com.cloudian.backend.modules.auth.AuthenticationCookieService;
import com.cloudian.backend.modules.user.dto.ChangePasswordRequest;
import com.cloudian.backend.modules.user.dto.EmailChangeRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.modules.user.dto.UpdateMeRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;

/** /api/me — the current user reads and updates their own profile. Requires a valid access token. */
@RequiredArgsConstructor
@RestController
@RequestMapping("/me")
public class UserController {

    private final UserService userService;
    private final UserProfileImageService userProfileImageService;
    private final EmailChangeService emailChangeService;
    private final PasswordChangeService passwordChangeService;
    private final AuthenticationCookieService authenticationCookieService;

//    public UserController(UserService userService) {
//        this.userService = userService;
//    }

    @GetMapping
    public MeResponse getMe(@AuthenticationPrincipal CustomUserDetails principal) {
        System.out.println("Hello world");
        return userService.getMe(principal.getUserId());
    }

    @PatchMapping
    public MeResponse updateMe(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody UpdateMeRequest request
    ) {
        return userService.updateMe(principal.getUserId(), request);
    }

    @PostMapping ("/email-change")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestEmailChange(@AuthenticationPrincipal CustomUserDetails principal,
                                   @Valid @RequestBody EmailChangeRequest request) {
        emailChangeService.request(principal.getUserId(), request);
    }

    @PostMapping("/password-change")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal CustomUserDetails principal,
                               @Valid @RequestBody ChangePasswordRequest request,
                               HttpServletResponse servletResponse) {
        passwordChangeService.change(principal.getUserId(), request);
        if (request.shouldLogoutAllDevices()) {
            SecurityContextHolder.clearContext();
            authenticationCookieService.clearAuthenticationCookies(servletResponse);
        }
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MeResponse uploadAvatar(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestPart("file") MultipartFile file
    ) {
        return userProfileImageService.uploadAvatar(principal.getUserId(), file);
    }

    @DeleteMapping("/avatar")
    public MeResponse deleteAvatar(@AuthenticationPrincipal CustomUserDetails principal) {
        return userProfileImageService.deleteAvatar(principal.getUserId());
    }

    @PostMapping(value = "/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MeResponse uploadCover(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestPart("file") MultipartFile file
    ) {
        return userProfileImageService.uploadCover(principal.getUserId(), file);
    }

    @DeleteMapping("/cover")
    public MeResponse deleteCover(@AuthenticationPrincipal CustomUserDetails principal) {
        return userProfileImageService.deleteCover(principal.getUserId());
    }
}
