package com.cloudian.backend.modules.user;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletResponse;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.auth.AuthenticationCookieService;
import com.cloudian.backend.modules.user.dto.ChangePasswordRequest;
import com.cloudian.backend.security.CustomUserDetails;

class UserControllerTests {

    @Test
    void changePasswordClearsCookiesWhenLoggingOutAllDevices() {
        UserService userService = mock(UserService.class);
        UserProfileImageService profileImageService = mock(UserProfileImageService.class);
        EmailChangeService emailChangeService = mock(EmailChangeService.class);
        PasswordChangeService passwordChangeService = mock(PasswordChangeService.class);
        AuthenticationCookieService cookieService = mock(AuthenticationCookieService.class);

        UserController controller = new UserController(
                userService,
                profileImageService,
                emailChangeService,
                passwordChangeService,
                cookieService
        );

        UUID userId = UUID.randomUUID();
        CustomUserDetails principal = userDetails(userId);
        ChangePasswordRequest request = new ChangePasswordRequest("OldPass1!", "NewPass2@", null);
        MockHttpServletResponse response = new MockHttpServletResponse();

        controller.changePassword(principal, request, response);

        verify(passwordChangeService).change(userId, request);
        verify(cookieService).clearAuthenticationCookies(response);
    }

    @Test
    void changePasswordKeepsCookiesWhenLogoutAllDevicesIsFalse() {
        UserService userService = mock(UserService.class);
        UserProfileImageService profileImageService = mock(UserProfileImageService.class);
        EmailChangeService emailChangeService = mock(EmailChangeService.class);
        PasswordChangeService passwordChangeService = mock(PasswordChangeService.class);
        AuthenticationCookieService cookieService = mock(AuthenticationCookieService.class);

        UserController controller = new UserController(
                userService,
                profileImageService,
                emailChangeService,
                passwordChangeService,
                cookieService
        );

        UUID userId = UUID.randomUUID();
        CustomUserDetails principal = userDetails(userId);
        ChangePasswordRequest request = new ChangePasswordRequest("OldPass1!", "NewPass2@", false);
        MockHttpServletResponse response = new MockHttpServletResponse();

        controller.changePassword(principal, request, response);

        verify(passwordChangeService).change(userId, request);
        verify(cookieService, never()).clearAuthenticationCookies(response);
    }

    private static CustomUserDetails userDetails(UUID userId) {
        UserAccount account = new UserAccount();
        account.setId(userId);
        account.setEmail("user@example.com");
        account.setPasswordHash("hashed");
        account.setAccountStatus(AccountStatus.ACTIVE);
        account.setSystemRole(SystemRole.USER);
        return new CustomUserDetails(account);
    }
}
