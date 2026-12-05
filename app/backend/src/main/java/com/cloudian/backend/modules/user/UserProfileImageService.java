package com.cloudian.backend.modules.user;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

import lombok.RequiredArgsConstructor;

/**
 * Manages user avatar and profile cover images stored privately in MinIO
 * and exposes presigned GET URLs for display.
 */
@Service
@RequiredArgsConstructor
public class UserProfileImageService {

    public static final long AVATAR_MAX_BYTES = 2L * 1024 * 1024;
    public static final long COVER_MAX_BYTES = 5L * 1024 * 1024;

    private static final String AVATAR_FOLDER_PREFIX = "user-avatars/";
    private static final String COVER_FOLDER_PREFIX = "user-covers/";

    private final UserAccountRepository userAccountRepository;
    private final ImageUploadService imageUploadService;
    private final StorageService storageService;

    @Transactional
    public MeResponse uploadAvatar(UUID userId, MultipartFile file) {
        UserAccount user = findUser(userId);
        String newKey = imageUploadService.uploadImage(file, AVATAR_FOLDER_PREFIX + userId, AVATAR_MAX_BYTES);
        String previousKey = user.getAvatarUrl();

        UserAccount saved;
        try {
            user.setAvatarUrl(newKey);
            saved = userAccountRepository.saveAndFlush(user);
        } catch (RuntimeException exception) {
            storageService.delete(newKey);
            throw exception;
        }

        if (previousKey != null && !previousKey.isBlank() && !previousKey.equals(newKey)) {
            deleteAfterCommit(previousKey);
        }
        return toMeResponse(saved);
    }

    @Transactional
    public MeResponse deleteAvatar(UUID userId) {
        UserAccount user = findUser(userId);
        String previousKey = user.getAvatarUrl();
        if (previousKey == null || previousKey.isBlank()) {
            return toMeResponse(user);
        }
        user.setAvatarUrl(null);
        UserAccount saved = userAccountRepository.saveAndFlush(user);
        deleteAfterCommit(previousKey);
        return toMeResponse(saved);
    }

    @Transactional
    public MeResponse uploadCover(UUID userId, MultipartFile file) {
        UserAccount user = findUser(userId);
        String newKey = imageUploadService.uploadImage(file, COVER_FOLDER_PREFIX + userId, COVER_MAX_BYTES);
        String previousKey = user.getCoverImageUrl();

        UserAccount saved;
        try {
            user.setCoverImageUrl(newKey);
            saved = userAccountRepository.saveAndFlush(user);
        } catch (RuntimeException exception) {
            storageService.delete(newKey);
            throw exception;
        }

        if (previousKey != null && !previousKey.isBlank() && !previousKey.equals(newKey)) {
            deleteAfterCommit(previousKey);
        }
        return toMeResponse(saved);
    }

    @Transactional
    public MeResponse deleteCover(UUID userId) {
        UserAccount user = findUser(userId);
        String previousKey = user.getCoverImageUrl();
        if (previousKey == null || previousKey.isBlank()) {
            return toMeResponse(user);
        }
        user.setCoverImageUrl(null);
        UserAccount saved = userAccountRepository.saveAndFlush(user);
        deleteAfterCommit(previousKey);
        return toMeResponse(saved);
    }

    public String resolveAvatarUrl(String objectKey) {
        return resolveUrl(objectKey);
    }

    public String resolveCoverUrl(String objectKey) {
        return resolveUrl(objectKey);
    }

    public MeResponse toMeResponse(UserAccount user) {
        return MeResponse.from(
                user,
                resolveAvatarUrl(user.getAvatarUrl()),
                resolveCoverUrl(user.getCoverImageUrl()));
    }

    private String resolveUrl(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return null;
        }
        return storageService.presignedGetUrl(objectKey);
    }

    private void deleteAfterCommit(String objectKey) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    storageService.delete(objectKey);
                }
            });
            return;
        }
        storageService.delete(objectKey);
    }

    private UserAccount findUser(UUID userId) {
        return userAccountRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }
}
