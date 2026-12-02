package com.cloudian.backend.modules.user;

import com.cloudian.backend.modules.user.dto.ChangePasswordRequest;
import com.cloudian.backend.modules.user.dto.EmailChangeRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.modules.user.dto.UpdateMeRequest;
import com.cloudian.backend.modules.user.dto.RequestPasswordChangeOtpRequest;
import com.cloudian.backend.modules.user.dto.ConfirmPasswordChangeOtpRequest;
import com.cloudian.backend.security.CustomUserDetails;
import com.cloudian.backend.modules.auth.AuthenticationCookieService;

import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletResponse;

/**
 * /api/me — the current user reads and updates their own profile. Requires a
 * valid access token.
 */
@RequiredArgsConstructor
@RestController
@RequestMapping("/me")
public class UserController {

    private final UserService userService;
    private final EmailChangeService emailChangeService;
    private final PasswordChangeService passwordChangeService;
    private final PasswordChangeOtpService passwordChangeOtpService;
    private final AuthenticationCookieService authenticationCookieService;

    // public UserController(UserService userService) {
    // this.userService = userService;
    // }

    @GetMapping
    public MeResponse getMe(@AuthenticationPrincipal CustomUserDetails principal) {
        return userService.getMe(principal.getUserId());
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MeResponse updateAvatar(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam("file") MultipartFile file) {
        return userService.updateAvatar(principal.getUserId(), file);
    }

    @PatchMapping
    public MeResponse updateMe(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody UpdateMeRequest request) {
        return userService.updateMe(principal.getUserId(), request);
    }

    @PostMapping("/email-change")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestEmailChange(@AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody EmailChangeRequest request) {
        emailChangeService.request(principal.getUserId(), request);
    }

    @PostMapping("/password-change")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        passwordChangeService.change(principal.getUserId(), request);
    }

    @PostMapping("/password-change/request-otp")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestPasswordChangeOtp(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody RequestPasswordChangeOtpRequest request) {
        passwordChangeOtpService.requestOtp(principal.getUserId(), request);
    }

    @PostMapping("/password-change/confirm")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmPasswordChangeOtp(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ConfirmPasswordChangeOtpRequest request,
            HttpServletResponse servletResponse) {
        passwordChangeOtpService.confirmOtp(principal.getUserId(), request);
        // The OTP service revokes all sessions. Clear the browser's HttpOnly cookies
        // in the same response so the next /auth/login request is not sent stale
        // tokens.
        authenticationCookieService.clearAuthenticationCookies(servletResponse);
    }
}
