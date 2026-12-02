package com.cloudian.backend.modules.user;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.constants.RedisKey;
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

/** Email OTP flow used by the signed-in Profile screen. */
@Service
public class PasswordChangeOtpService {

    private static final Logger LOGGER = LoggerFactory.getLogger(PasswordChangeOtpService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final String INVALID_OTP_MESSAGE = "The verification code is invalid or has expired.";
    private static final String TOO_MANY_ATTEMPTS_MESSAGE = "Too many incorrect verification codes. Request a new code later.";
    private static final String PERSONAL_ACCOUNT_ONLY_MESSAGE = "Only personal accounts can change a password here.";
    private static final String VERIFIED_EMAIL_REQUIRED_MESSAGE = "Verify your email address before changing your password.";
    private static final String SAME_PASSWORD_MESSAGE = "The new password must be different from the current one.";
    private static final String COOLDOWN_MESSAGE = "Please wait before requesting another verification code.";

    private final UserAccountRepository userAccountRepository;
    private final RefreshSessionRepository refreshSessionRepository;
    private final RedisService redisService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final Duration otpTtl;
    private final Duration cooldown;
    private final int maxAttempts;

    public PasswordChangeOtpService(
            UserAccountRepository userAccountRepository,
            RefreshSessionRepository refreshSessionRepository,
            RedisService redisService,
            EmailService emailService,
            PasswordEncoder passwordEncoder,
            @Value("${app.password-change.otp-ttl:PT5M}") Duration otpTtl,
            @Value("${app.password-change.otp-cooldown:PT1M}") Duration cooldown,
            @Value("${app.password-change.otp-max-attempts:5}") int maxAttempts) {
        this.userAccountRepository = userAccountRepository;
        this.refreshSessionRepository = refreshSessionRepository;
        this.redisService = redisService;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.otpTtl = otpTtl;
        this.cooldown = cooldown;
        this.maxAttempts = maxAttempts;
    }

    public void requestOtp(UUID userId, RequestPasswordChangeOtpRequest request) {
        UserAccount user = findEligibleUser(userId);
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, SAME_PASSWORD_MESSAGE);
        }

        String userIdText = userId.toString();
        String cooldownKey = RedisKey.passwordChangeOtpCooldown(userIdText);
        if (!redisService.setIfAbsent(cooldownKey, "1", cooldown)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, COOLDOWN_MESSAGE);
        }

        String otp = String.format(Locale.ROOT, "%06d", SECURE_RANDOM.nextInt(1_000_000));
        String otpKey = RedisKey.passwordChangeOtp(userIdText);
        String pendingPasswordKey = RedisKey.passwordChangePendingPasswordHash(userIdText);

        try {
            // Store only BCrypt hashes. The raw password and OTP are never persisted in Redis.
            redisService.set(otpKey, passwordEncoder.encode(otp), otpTtl);
            redisService.set(pendingPasswordKey, passwordEncoder.encode(request.newPassword()), otpTtl);
            redisService.delete(RedisKey.passwordChangeOtpAttempts(userIdText));
            emailService.sendPasswordChangeOtp(user.getEmail(), user.getFullName(), otp, otpTtl.toMinutes());
        } catch (RuntimeException exception) {
            redisService.delete(otpKey);
            redisService.delete(pendingPasswordKey);
            redisService.delete(cooldownKey);
            LOGGER.warn("Could not start password-change verification for user {}", userId, exception);
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Could not send the verification email. Please try again.");
        }
    }

    @Transactional
    public void confirmOtp(UUID userId, ConfirmPasswordChangeOtpRequest request) {
        UserAccount user = findEligibleUser(userId);
        String userIdText = userId.toString();
        String otpKey = RedisKey.passwordChangeOtp(userIdText);
        String pendingPasswordKey = RedisKey.passwordChangePendingPasswordHash(userIdText);
        String attemptsKey = RedisKey.passwordChangeOtpAttempts(userIdText);

        String storedOtpHash = redisService.get(otpKey).orElseThrow(PasswordChangeOtpService::invalidOtp);
        String pendingPasswordHash = redisService.get(pendingPasswordKey)
                .orElseThrow(PasswordChangeOtpService::invalidOtp);

        long attempts = redisService.get(attemptsKey).map(Long::parseLong).orElse(0L);
        if (attempts >= maxAttempts) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, TOO_MANY_ATTEMPTS_MESSAGE);
        }

        if (!passwordEncoder.matches(request.otp(), storedOtpHash)) {
            long newAttempts = redisService.increment(attemptsKey, otpTtl);
            if (newAttempts >= maxAttempts) {
                redisService.delete(otpKey);
                redisService.delete(pendingPasswordKey);
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, TOO_MANY_ATTEMPTS_MESSAGE);
            }
            throw invalidOtp();
        }

        // GETDEL ensures that concurrent confirmations cannot consume the same OTP twice.
        String consumedOtpHash = redisService.getAndDelete(otpKey)
                .orElseThrow(PasswordChangeOtpService::invalidOtp);
        if (!consumedOtpHash.equals(storedOtpHash)) {
            throw invalidOtp();
        }
        String consumedPasswordHash = redisService.getAndDelete(pendingPasswordKey)
                .orElseThrow(PasswordChangeOtpService::invalidOtp);
        if (!consumedPasswordHash.equals(pendingPasswordHash)) {
            throw invalidOtp();
        }

        user.setPasswordHash(consumedPasswordHash);
        userAccountRepository.saveAndFlush(user);
        refreshSessionRepository.revokeAllActiveByUserId(userId, Instant.now());

        redisService.delete(attemptsKey);
        redisService.delete(RedisKey.passwordChangeOtpCooldown(userIdText));
        redisService.delete(RedisKey.passwordChangeAttempts(userIdText));

        try {
            emailService.sendPasswordChangedNotice(user.getEmail(), user.getFullName());
        } catch (RuntimeException exception) {
            LOGGER.warn("Password changed, but notification email could not be sent for user {}", userId, exception);
        }
    }

    private UserAccount findEligibleUser(UUID userId) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authentication is required."));

        if (user.getAccountType() != AccountType.PERSONAL || user.getPasswordHash() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, PERSONAL_ACCOUNT_ONLY_MESSAGE);
        }
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account cannot change its password.");
        }
        if (user.getEmailVerifiedAt() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, VERIFIED_EMAIL_REQUIRED_MESSAGE);
        }
        return user;
    }

    private static ApiException invalidOtp() {
        return new ApiException(HttpStatus.BAD_REQUEST, INVALID_OTP_MESSAGE);
    }
}
