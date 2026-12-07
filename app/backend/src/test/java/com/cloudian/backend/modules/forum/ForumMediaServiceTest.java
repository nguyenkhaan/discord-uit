package com.cloudian.backend.modules.forum;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.ForumPostMedia;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.repositories.ForumPostMediaRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

class ForumMediaServiceTest {
    private final ForumPostMediaRepository media = mock(ForumPostMediaRepository.class);
    private final UserAccountRepository users = mock(UserAccountRepository.class);
    private final ImageUploadService images = mock(ImageUploadService.class);
    private final StorageService storage = mock(StorageService.class);
    private final ForumMediaService service = new ForumMediaService(media, users, images, storage);

    @Test
    void uploadStoresKeyAndReturnsPresignedUrl() {
        UUID userId = UUID.randomUUID();
        var file = new MockMultipartFile("file", "cover.png", "image/png", new byte[] {1});
        when(images.uploadImage(file, "forum-media/" + userId, 5L * 1024 * 1024)).thenReturn("forum-media/key.png");
        when(storage.presignedGetUrl("forum-media/key.png")).thenReturn("https://signed");
        when(media.saveAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        var result = service.upload(userId, file);
        assertEquals("https://signed", result.url());
        verify(media).saveAndFlush(any());
    }

    @Test
    void rejectsMediaOwnedByAnotherUser() {
        UUID mediaId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        ForumPostMedia image = new ForumPostMedia();
        image.setId(mediaId);
        UserAccount another = new UserAccount();
        another.setId(UUID.randomUUID());
        image.setUploader(another);
        when(media.findAllById(java.util.Set.of(mediaId))).thenReturn(List.of(image));
        ForumPost post = new ForumPost();
        post.setId(UUID.randomUUID());
        assertThrows(RuntimeException.class, () -> service.attach(post, authorId, mediaId,
                "{\"type\":\"doc\",\"content\":[]}"));
        assertNull(image.getPost());
    }

    @Test
    void signsInlineImageAgainWhenReadingPost() {
        UUID id = UUID.randomUUID();
        ForumPost post = new ForumPost();
        post.setId(UUID.randomUUID());
        post.setContent("{\"type\":\"doc\",\"content\":[{\"type\":\"image\",\"attrs\":{\"mediaId\":\"" + id + "\",\"alt\":\"Figure\"}}]}");
        ForumPostMedia image = new ForumPostMedia();
        image.setId(id);
        image.setObjectKey("key.png");
        when(media.findByPost_Id(post.getId())).thenReturn(List.of(image));
        when(storage.presignedGetUrl("key.png")).thenReturn("https://fresh.example/image");
        assertTrue(service.contentWithUrls(post).contains("https://fresh.example/image"));
    }
}
