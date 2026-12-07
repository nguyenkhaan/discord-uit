package com.cloudian.backend.modules.forum;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.ForumPostMedia;
import com.cloudian.backend.repositories.ForumPostMediaRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ForumMediaService {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private final ForumPostMediaRepository mediaRepository;
    private final UserAccountRepository userRepository;
    private final ImageUploadService imageUploadService;
    private final StorageService storageService;

    @Transactional
    public ForumMediaUploadResponse upload(UUID userId, MultipartFile file) {
        String key = imageUploadService.uploadImage(file, "forum-media/" + userId, MAX_BYTES);
        ForumPostMedia media = new ForumPostMedia();
        media.setUploader(userRepository.getReferenceById(userId));
        media.setObjectKey(key);
        media.setMimeType(key.endsWith(".png") ? "image/png" : key.endsWith(".webp") ? "image/webp" : "image/jpeg");
        media.setSizeBytes(Math.toIntExact(file.getSize()));
        media.setCreatedAt(Instant.now());
        try {
            media = mediaRepository.saveAndFlush(media);
        } catch (RuntimeException exception) {
            storageService.delete(key);
            throw exception;
        }
        return new ForumMediaUploadResponse(media.getId(), storageService.presignedGetUrl(key));
    }

    @Transactional
    public void attach(ForumPost post, UUID userId, UUID coverMediaId, String content) {
        Set<UUID> ids = new HashSet<>(ForumContent.imageMediaIds(content));
        if (coverMediaId != null) ids.add(coverMediaId);
        if (ids.isEmpty()) {
            post.setCoverImageKey(null);
            return;
        }
        var media = mediaRepository.findAllById(ids);
        if (media.size() != ids.size()) throw invalidMedia();
        String coverKey = null;
        for (ForumPostMedia item : media) {
            if (!userId.equals(item.getUploader().getId())
                    || item.getPost() != null && !post.getId().equals(item.getPost().getId())) {
                throw invalidMedia();
            }
            if (item.getId().equals(coverMediaId)) coverKey = item.getObjectKey();
        }
        media.forEach(item -> item.setPost(post));
        post.setCoverImageKey(coverKey);
    }

    @Transactional(readOnly = true)
    public String contentWithUrls(ForumPost post) {
        Map<UUID, String> urls = new HashMap<>();
        mediaRepository.findByPost_Id(post.getId()).forEach(media ->
                urls.put(media.getId(), storageService.presignedGetUrl(media.getObjectKey())));
        return ForumContent.withImageUrls(post.getContent(), urls);
    }

    public String coverUrl(ForumPost post) {
        return post.getCoverImageKey() == null ? null : storageService.presignedGetUrl(post.getCoverImageKey());
    }

    public UUID coverMediaId(ForumPost post) {
        if (post.getCoverImageKey() == null) return null;
        return mediaRepository.findByPost_Id(post.getId()).stream()
                .filter(media -> post.getCoverImageKey().equals(media.getObjectKey()))
                .map(ForumPostMedia::getId).findFirst().orElse(null);
    }

    private static ApiException invalidMedia() {
        return new ApiException(HttpStatus.BAD_REQUEST, "Invalid or unauthorized forum media.");
    }

    public record ForumMediaUploadResponse(UUID mediaId, String url) {}
}
