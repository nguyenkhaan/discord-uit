package com.cloudian.backend.modules.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.ConfirmPasswordChangeOtpRequest;
import com.cloudian.backend.modules.user.dto.RequestPasswordChangeOtpRequest;
import com.cloudian.backend.repositories.RefreshSessionRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.EmailService;
import com.cloudian.backend.services.RedisService;

class PasswordChangeOtpServiceTests {

    private UserAccountRepository userAccountRepository;
    private RefreshSessionRepository refreshSessionRepository;
    private RedisService redisService;
    private EmailService emailService;
    private PasswordEncoder passwordEncoder;
    private PasswordChangeOtpService service;
    private UserAccount user;

    @BeforeEach
    void setUp() {
        userAccountRepository = mock(UserAccountRepository.class);
        refreshSessionRepository = mock(RefreshSessionRepository.class);
        redisService = mock(RedisService.class);
        emailService = mock(EmailService.class);
        passwordEncoder = new BCryptPasswordEncoder(4);
        service = new PasswordChangeOtpService(
                userAccountRepository,
                refreshSessionRepository,
                redisService,
                emailService,
                passwordEncoder,
                Duration.ofMinutes(5),
                Duration.ofMinutes(1),
                5);

        user = new UserAccount();
        user.setId(UUID.randomUUID());
        user.setEmail("bob@example.com");
        user.setFullName("Bob Nguyen");
        user.setAccountType(AccountType.PERSONAL);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setEmailVerifiedAt(Instant.now());
        user.setPasswordHash(passwordEncoder.encode("OldPassword123"));
        when(userAccountRepository.findById(user.getId())).thenReturn(Optional.of(user));
    }

    @Test
    void requestOtpStoresOnlyHashesAndSendsSixDigitCode() {
        when(redisService.setIfAbsent(anyString(), eq("1"), any(Duration.class))).thenReturn(true);

        service.requestOtp(user.getId(), new RequestPasswordChangeOtpRequest("NewPassword456"));

        ArgumentCaptor<String> codeCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordChangeOtp(eq(user.getEmail()), eq(user.getFullName()),
                codeCaptor.capture(), eq(5L));
        String otp = codeCaptor.getValue();
        assertThat(otp).matches("\\d{6}");

        ArgumentCaptor<String> storedHashCaptor = ArgumentCaptor.forClass(String.class);
        verify(redisService, org.mockito.Mockito.times(2)).set(anyString(), storedHashCaptor.capture(), eq(Duration.ofMinutes(5)));
        assertThat(storedHashCaptor.getAllValues()).hasSize(2)
                .allSatisfy(hash -> assertThat(hash).startsWith("$2"));
        assertThat(storedHashCaptor.getAllValues()).anySatisfy(hash ->
                assertThat(passwordEncoder.matches(otp, hash)).isTrue());
        assertThat(storedHashCaptor.getAllValues()).noneMatch("NewPassword456"::equals);
    }

    @Test
    void confirmOtpChangesPasswordAndRevokesAllSessions() {
        String otpHash = passwordEncoder.encode("123456");
        String newPasswordHash = passwordEncoder.encode("NewPassword456");
        when(redisService.get("auth:password-change-otp:" + user.getId())).thenReturn(Optional.of(otpHash));
        when(redisService.get("auth:password-change-pending-hash:" + user.getId())).thenReturn(Optional.of(newPasswordHash));
        when(redisService.get("auth:password-change-otp-attempts:" + user.getId())).thenReturn(Optional.empty());
        when(redisService.getAndDelete("auth:password-change-otp:" + user.getId())).thenReturn(Optional.of(otpHash));
        when(redisService.getAndDelete("auth:password-change-pending-hash:" + user.getId())).thenReturn(Optional.of(newPasswordHash));

        service.confirmOtp(user.getId(), new ConfirmPasswordChangeOtpRequest("123456"));

        assertThat(passwordEncoder.matches("NewPassword456", user.getPasswordHash())).isTrue();
        verify(userAccountRepository).saveAndFlush(user);
        verify(refreshSessionRepository).revokeAllActiveByUserId(eq(user.getId()), any(Instant.class));
        verify(emailService).sendPasswordChangedNotice(user.getEmail(), user.getFullName());
    }

    @Test
    void rejectsUitAccounts() {
        user.setAccountType(AccountType.UIT);

        assertThatThrownBy(() -> service.requestOtp(user.getId(),
                new RequestPasswordChangeOtpRequest("NewPassword456")))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(emailService, never()).sendPasswordChangeOtp(anyString(), anyString(), anyString(), anyLong());
    }

    @Test
    void rejectsAnUnverifiedEmailAddress() {
        user.setEmailVerifiedAt(null);

        assertThatThrownBy(() -> service.requestOtp(user.getId(),
                new RequestPasswordChangeOtpRequest("NewPassword456")))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(redisService, never()).setIfAbsent(anyString(), anyString(), any(Duration.class));
    }

    @Test
    void countsIncorrectOtpAttemptsWithoutChangingPassword() {
        String otpHash = passwordEncoder.encode("123456");
        String newPasswordHash = passwordEncoder.encode("NewPassword456");
        when(redisService.get("auth:password-change-otp:" + user.getId())).thenReturn(Optional.of(otpHash));
        when(redisService.get("auth:password-change-pending-hash:" + user.getId())).thenReturn(Optional.of(newPasswordHash));
        when(redisService.get("auth:password-change-otp-attempts:" + user.getId())).thenReturn(Optional.empty());
        when(redisService.increment("auth:password-change-otp-attempts:" + user.getId(), Duration.ofMinutes(5)))
                .thenReturn(1L);

        assertThatThrownBy(() -> service.confirmOtp(user.getId(), new ConfirmPasswordChangeOtpRequest("000000")))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        assertThat(passwordEncoder.matches("OldPassword123", user.getPasswordHash())).isTrue();
        verify(userAccountRepository, never()).saveAndFlush(user);
        verify(refreshSessionRepository, never()).revokeAllActiveByUserId(any(UUID.class), any(Instant.class));
    }
}
