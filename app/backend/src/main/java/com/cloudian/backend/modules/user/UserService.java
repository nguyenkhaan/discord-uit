package com.cloudian.backend.modules.user;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.modules.user.dto.UpdateMeRequest;
import com.cloudian.backend.modules.user.dto.UserLookupResponse;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.utils.EmailUtil;

@Service
public class UserService {

    private final UserAccountRepository userAccountRepository;
    private final UserProfileImageService userProfileImageService;

    public UserService(UserAccountRepository userAccountRepository) {
        this(userAccountRepository, null);
    }

    @Autowired
    public UserService(
            UserAccountRepository userAccountRepository,
            UserProfileImageService userProfileImageService
    ) {
        this.userAccountRepository = userAccountRepository;
        this.userProfileImageService = userProfileImageService;
    }

    @Transactional(readOnly = true)
    public MeResponse getMe(UUID userId) {
        return toMeResponse(findUser(userId));
    }

    @Transactional
    public MeResponse updateMe(UUID userId, UpdateMeRequest request) {
        UserAccount user = findUser(userId);

        if (request.fullName() != null) {
            user.setFullName(request.fullName().strip());
        }

        // Flush so auditing fills updated_at before the response is built.
        return toMeResponse(userAccountRepository.saveAndFlush(user));
    }

    private MeResponse toMeResponse(UserAccount user) {
        return userProfileImageService != null
                ? userProfileImageService.toMeResponse(user)
                : MeResponse.from(user);
    }

    /** Exact-match lookup of an ACTIVE account. Unverified and banned accounts are reported as not found. */
    @Transactional(readOnly = true)
    public UserLookupResponse lookupByEmail(String email) {
        String normalizedEmail = EmailUtil.normalize(email);
        if (normalizedEmail == null || normalizedEmail.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email is required.");
        }

        return userAccountRepository.findByEmail(normalizedEmail)
                .filter(user -> user.getAccountStatus() == AccountStatus.ACTIVE)
                .map(user -> UserLookupResponse.from(
                        user,
                        userProfileImageService == null
                                ? null
                                : userProfileImageService.resolveAvatarUrl(user.getAvatarUrl())))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No active user found with this email."));
    }

    private UserAccount findUser(UUID userId) {
        return userAccountRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }
}
