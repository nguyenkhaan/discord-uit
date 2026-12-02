package com.cloudian.backend.modules.user;

import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.modules.user.dto.UpdateMeRequest;
import com.cloudian.backend.modules.user.dto.UserLookupResponse;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.utils.EmailUtil;

@Service
public class UserService {

    private static final Logger LOGGER = LoggerFactory.getLogger(UserService.class);
    private static final String AVATAR_FOLDER = "profile-avatars";

    private final UserAccountRepository userAccountRepository;
    private final ImageUploadService imageUploadService;
    private final StorageService storageService;

    public UserService(
            UserAccountRepository userAccountRepository,
            ImageUploadService imageUploadService,
            StorageService storageService) {
        this.userAccountRepository = userAccountRepository;
        this.imageUploadService = imageUploadService;
        this.storageService = storageService;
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
        if (request.displayName() != null) {
            user.setDisplayName(normalizeOptional(request.displayName()));
        }
        if (request.phoneNumber() != null) {
            user.setPhoneNumber(normalizeOptional(request.phoneNumber()));
        }
        if (request.faculty() != null) {
            user.setFaculty(normalizeOptional(request.faculty()));
        }
        if (request.cohort() != null) {
            user.setCohort(normalizeOptional(request.cohort()));
        }
        if (request.bio() != null) {
            user.setBio(normalizeOptional(request.bio()));
        }

        // Flush so auditing fills updated_at before the response is built.
        return toMeResponse(userAccountRepository.saveAndFlush(user));
    }


    /** Uploads and replaces the current user's avatar. The object key stays private in the database. */
    @Transactional
    public MeResponse updateAvatar(UUID userId, MultipartFile file) {
        UserAccount user = findUser(userId);
        String newObjectKey = imageUploadService.uploadImage(file, AVATAR_FOLDER + "/" + userId);
        deleteImageIfRolledBack(newObjectKey);

        String previousObjectKey = user.getAvatarObjectKey();
        user.setAvatarObjectKey(newObjectKey);
        UserAccount savedUser = userAccountRepository.saveAndFlush(user);
        deleteImageAfterCommit(previousObjectKey);

        return toMeResponse(savedUser);
    }

    private MeResponse toMeResponse(UserAccount user) {
        return MeResponse.from(user, avatarUrl(user.getAvatarObjectKey()));
    }

    private String avatarUrl(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return storageService.presignedGetUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not create the avatar link for user {}", objectKey, exception);
            return null;
        }
    }

    private void deleteImageIfRolledBack(String objectKey) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    storageService.delete(objectKey);
                }
            }
        });
    }

    private void deleteImageAfterCommit(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                storageService.delete(objectKey);
            }
        });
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
                .map(UserLookupResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No active user found with this email."));
    }

    private UserAccount findUser(UUID userId) {
        return userAccountRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }

    private String normalizeOptional(String value) {
        String normalized = value.strip();
        return normalized.isEmpty() ? null : normalized;
    }
}
