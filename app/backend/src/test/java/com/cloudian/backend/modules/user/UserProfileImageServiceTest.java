package com.cloudian.backend.modules.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.util.unit.DataSize;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.MeResponse;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

class UserProfileImageServiceTest {

    private static final byte[] PNG_HEADER = {
            (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 0, 0, 0, 0
    };

    private UserAccountRepository userAccountRepository;
    private ImageUploadService imageUploadService;
    private StorageService storageService;
    private UserProfileImageService service;

    @BeforeEach
    void setUp() {
        userAccountRepository = mock(UserAccountRepository.class);
        imageUploadService = mock(ImageUploadService.class);
        storageService = mock(StorageService.class);
        service = new UserProfileImageService(userAccountRepository, imageUploadService, storageService);
    }

    @Test
    void uploadAvatarReplacesPreviousKeyDeletesOldObjectAndSignsUrl() {
        UUID userId = UUID.randomUUID();
        UserAccount user = user(userId);
        user.setAvatarUrl("user-avatars/" + userId + "/old.png");
        MockMultipartFile file = new MockMultipartFile("file", "avatar.png", "image/png", PNG_HEADER);

        String newKey = "user-avatars/" + userId + "/new.png";
        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(user));
        when(imageUploadService.uploadImage(file, "user-avatars/" + userId, UserProfileImageService.AVATAR_MAX_BYTES))
                .thenReturn(newKey);
        when(userAccountRepository.saveAndFlush(user)).thenReturn(user);
        when(storageService.presignedGetUrl(newKey)).thenReturn("https://minio.local/signed-avatar");

        MeResponse response = service.uploadAvatar(userId, file);

        assertThat(user.getAvatarUrl()).isEqualTo(newKey);
        assertThat(response.avatarUrl()).isEqualTo("https://minio.local/signed-avatar");
        assertThat(response.coverImageUrl()).isNull();
        verify(storageService).delete("user-avatars/" + userId + "/old.png");
    }

    @Test
    void uploadCoverUsesFiveMegabyteLimitAndDeletesPreviousCover() {
        UUID userId = UUID.randomUUID();
        UserAccount user = user(userId);
        user.setCoverImageUrl("user-covers/" + userId + "/old.jpg");
        MockMultipartFile file = new MockMultipartFile("file", "cover.png", "image/png", PNG_HEADER);

        String newKey = "user-covers/" + userId + "/new.png";
        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(user));
        when(imageUploadService.uploadImage(file, "user-covers/" + userId, UserProfileImageService.COVER_MAX_BYTES))
                .thenReturn(newKey);
        when(userAccountRepository.saveAndFlush(user)).thenReturn(user);
        when(storageService.presignedGetUrl(newKey)).thenReturn("https://minio.local/signed-cover");

        MeResponse response = service.uploadCover(userId, file);

        assertThat(user.getCoverImageUrl()).isEqualTo(newKey);
        assertThat(response.coverImageUrl()).isEqualTo("https://minio.local/signed-cover");
        verify(storageService).delete("user-covers/" + userId + "/old.jpg");
    }

    @Test
    void uploadAvatarRejectsOversizedOrUnsupportedFileUsingRealImageValidator() {
        ImageUploadService realValidator = new ImageUploadService(storageService, DataSize.ofMegabytes(5));
        UserProfileImageService serviceWithValidator =
                new UserProfileImageService(userAccountRepository, realValidator, storageService);

        UUID userId = UUID.randomUUID();
        UserAccount user = user(userId);
        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(user));

        MockMultipartFile oversized = new MockMultipartFile(
                "file", "big.png", "image/png", new byte[(int) UserProfileImageService.AVATAR_MAX_BYTES + 1]);
        MockMultipartFile invalidType = new MockMultipartFile(
                "file", "fake.png", "image/png", "not-an-image".getBytes());

        assertThatThrownBy(() -> serviceWithValidator.uploadAvatar(userId, oversized))
                .isInstanceOfSatisfying(ApiException.class, ex ->
                        assertThat(ex.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
        assertThatThrownBy(() -> serviceWithValidator.uploadAvatar(userId, invalidType))
                .isInstanceOfSatisfying(ApiException.class, ex ->
                        assertThat(ex.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(userAccountRepository, never()).saveAndFlush(any());
        verify(storageService, never()).upload(anyString(), any(), anyLong(), anyString());
    }

    @Test
    void uploadAvatarCleansUpNewObjectWhenDatabaseSaveFails() {
        UUID userId = UUID.randomUUID();
        UserAccount user = user(userId);
        MockMultipartFile file = new MockMultipartFile("file", "avatar.png", "image/png", PNG_HEADER);
        String newKey = "user-avatars/" + userId + "/new.png";

        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(user));
        when(imageUploadService.uploadImage(eq(file), eq("user-avatars/" + userId), eq(UserProfileImageService.AVATAR_MAX_BYTES)))
                .thenReturn(newKey);
        when(userAccountRepository.saveAndFlush(user)).thenThrow(new RuntimeException("db error"));

        assertThatThrownBy(() -> service.uploadAvatar(userId, file))
                .isInstanceOf(RuntimeException.class);
        verify(storageService).delete(newKey);
    }

    @Test
    void deleteAvatarClearsKeyAndDeletesStoredObject() {
        UUID userId = UUID.randomUUID();
        UserAccount user = user(userId);
        user.setAvatarUrl("user-avatars/" + userId + "/current.png");

        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userAccountRepository.saveAndFlush(user)).thenReturn(user);

        MeResponse response = service.deleteAvatar(userId);

        assertThat(user.getAvatarUrl()).isNull();
        assertThat(response.avatarUrl()).isNull();
        verify(storageService).delete("user-avatars/" + userId + "/current.png");
    }

    @Test
    void resolveUrlsReturnNullSafelyWhenKeyIsNullOrBlank() {
        assertThat(service.resolveAvatarUrl(null)).isNull();
        assertThat(service.resolveAvatarUrl("   ")).isNull();
        assertThat(service.resolveCoverUrl(null)).isNull();
        assertThat(service.resolveCoverUrl("")).isNull();
        verify(storageService, never()).presignedGetUrl(anyString());
    }

    private static UserAccount user(UUID id) {
        UserAccount user = new UserAccount();
        user.setId(id);
        user.setEmail("an@example.com");
        user.setFullName("An Nguyen");
        user.setAccountType(AccountType.PERSONAL);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setSystemRole(SystemRole.USER);
        return user;
    }
}
