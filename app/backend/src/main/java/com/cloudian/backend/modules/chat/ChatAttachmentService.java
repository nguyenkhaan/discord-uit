package com.cloudian.backend.modules.chat;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.ChatMessageAttachment;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.repositories.ChatMessageAttachmentRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

/** Upload ảnh chat, kiểm tra ảnh khi gửi tin, tạo link xem ảnh */
@Service
public class ChatAttachmentService {

    public static final int MAX_ATTACHMENTS = 5;
    public static final long MAX_DOCUMENT_BYTES = 5L * 1024 * 1024;

    private static final String MIME_PDF = "application/pdf";
    private static final String MIME_TXT = "text/plain";
    private static final String MIME_DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    private static final byte[] PDF_MAGIC = new byte[] { 0x25, 0x50, 0x44, 0x46, 0x2D };
    private static final byte[] ZIP_MAGIC = new byte[] { 0x50, 0x4B, 0x03, 0x04 };
    private static final int TXT_SCAN_LIMIT = 4096;

    private static final Logger LOGGER = LoggerFactory.getLogger(ChatAttachmentService.class);
    private static final String INVALID_ATTACHMENTS = "The attached files are not available.";
    private static final String DEFAULT_FILE_NAME = "image";
    private static final int MAX_FILE_NAME_LENGTH = 255;

    private final ImageUploadService imageUploadService;
    private final StorageService storageService;
    private final MediaRepository mediaRepository;
    private final ChatMessageAttachmentRepository attachmentRepository;
    private final UserAccountRepository userAccountRepository;
    private final ServerRepository serverRepository;

    public ChatAttachmentService(
            ImageUploadService imageUploadService,
            StorageService storageService,
            MediaRepository mediaRepository,
            ChatMessageAttachmentRepository attachmentRepository,
            UserAccountRepository userAccountRepository) {
        this(
                imageUploadService,
                storageService,
                mediaRepository,
                attachmentRepository,
                userAccountRepository,
                null);
    }

    @Autowired
    public ChatAttachmentService(
            ImageUploadService imageUploadService,
            StorageService storageService,
            MediaRepository mediaRepository,
            ChatMessageAttachmentRepository attachmentRepository,
            UserAccountRepository userAccountRepository,
            ServerRepository serverRepository) {
        this.imageUploadService = imageUploadService;
        this.storageService = storageService;
        this.mediaRepository = mediaRepository;
        this.attachmentRepository = attachmentRepository;
        this.userAccountRepository = userAccountRepository;
        this.serverRepository = serverRepository;
    }

    /** Lưu ảnh hoặc tệp PDF/TXT/DOCX vào MinIO và tạo media READY */
    @Transactional
    public ChatAttachmentResponse upload(UUID serverId, UUID uploaderUserId, MultipartFile file) {
        if (serverRepository != null) {
            serverRepository.findByIdAndDeletedAtIsNull(serverId)
                    .filter(s -> s.getStatus() != ServerStatus.ACTIVE)
                    .ifPresent(s -> {
                        throw new ApiException(HttpStatus.CONFLICT, "Server is not active.");
                    });
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a file to upload.");
        }

        DocumentKind docKind = detectDocumentKind(file);
        String objectKey;
        String mimeType;
        int sizeBytes;
        String fileName = safeFileName(file.getOriginalFilename(), docKind != null ? "document" + docKind.extension : DEFAULT_FILE_NAME);

        if (docKind != null) {
            byte[] bytes = readDocumentBytes(file, docKind);
            objectKey = folderOf(serverId) + "/" + UUID.randomUUID() + docKind.extension;
            mimeType = docKind.mimeType;
            sizeBytes = bytes.length;
            storageService.upload(objectKey, new ByteArrayInputStream(bytes), bytes.length, mimeType);
        } else {
            objectKey = imageUploadService.uploadImage(file, folderOf(serverId));
            mimeType = mimeTypeOf(objectKey);
            sizeBytes = Math.toIntExact(file.getSize());
        }

        Media media = new Media();
        media.setUploadedBy(userAccountRepository.getReferenceById(uploaderUserId));
        media.setFileName(fileName);
        media.setMimeType(mimeType);
        media.setSizeBytes(sizeBytes);
        media.setObjectKey(objectKey);
        media.setStatus(MediaStatus.READY);

        try {
            return toResponse(mediaRepository.saveAndFlush(media));
        } catch (RuntimeException exception) {
            // Không lưu được DB thì xoá file vừa upload
            storageService.delete(objectKey);
            throw exception;
        }
    }

    /** Ảnh gửi kèm phải do chính người gửi upload vào server này, READY và chưa gắn vào tin nào */
    @Transactional(readOnly = true)
    public List<Media> resolveForSend(UUID serverId, UUID senderUserId, List<UUID> mediaIds) {
        if (mediaIds.size() > MAX_ATTACHMENTS
                || new HashSet<>(mediaIds).size() != mediaIds.size()
                // List.of().contains(null) ném NPE nên dùng stream
                || mediaIds.stream().anyMatch(Objects::isNull)) {
            throw invalidAttachments();
        }

        Map<UUID, Media> found = mediaRepository.findAllById(mediaIds).stream()
                .collect(Collectors.toMap(Media::getId, Function.identity()));
        String folderPrefix = folderOf(serverId) + "/";

        List<Media> ordered = mediaIds.stream().map(found::get).toList();
        boolean allValid = ordered.stream().allMatch(media -> media != null
                && media.getUploadedBy().getId().equals(senderUserId)
                && media.getStatus() == MediaStatus.READY
                && media.getObjectKey().startsWith(folderPrefix));

        if (!allValid || attachmentRepository.existsById_MediaIdIn(mediaIds)) {
            throw invalidAttachments();
        }
        return ordered;
    }

    /** Ảnh của nhiều tin, theo thứ tự trong tin */
    @Transactional(readOnly = true)
    public Map<UUID, List<ChatAttachmentResponse>> findByMessageIds(Collection<UUID> messageIds) {
        if (messageIds.isEmpty()) {
            return Map.of();
        }
        return attachmentRepository.findWithMediaByMessageIds(messageIds).stream()
                .collect(Collectors.groupingBy(
                        attachment -> attachment.getId().getChatMessageId(),
                        LinkedHashMap::new,
                        Collectors.mapping(
                                (ChatMessageAttachment attachment) -> toResponse(attachment.getMedia()),
                                Collectors.toList())));
    }

    /** Ảnh của một tin */
    @Transactional(readOnly = true)
    public List<ChatAttachmentResponse> findByMessageId(UUID messageId) {
        return findByMessageIds(List.of(messageId)).getOrDefault(messageId, List.of());
    }

    private ChatAttachmentResponse toResponse(Media media) {
        return new ChatAttachmentResponse(
                media.getId(),
                viewUrl(media.getObjectKey()),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes());
    }

    /** Lỗi tạo link thì trả null, không làm hỏng cả trang chat */
    public String viewUrl(String objectKey) {
        try {
            return storageService.presignedGetUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not create the file link for {}", objectKey, exception);
            return null;
        }
    }

    private enum DocumentKind {
        PDF(".pdf", MIME_PDF),
        TXT(".txt", MIME_TXT),
        DOCX(".docx", MIME_DOCX);

        final String extension;
        final String mimeType;

        DocumentKind(String extension, String mimeType) {
            this.extension = extension;
            this.mimeType = mimeType;
        }
    }

    private static DocumentKind detectDocumentKind(MultipartFile file) {
        String name = file.getOriginalFilename();
        String lowerName = name == null ? "" : name.toLowerCase(Locale.ROOT).trim();
        String contentType = file.getContentType();
        String lowerMime = contentType == null ? "" : contentType.toLowerCase(Locale.ROOT).trim();

        if (lowerName.endsWith(".pdf") || MIME_PDF.equals(lowerMime)) {
            return DocumentKind.PDF;
        }
        if (lowerName.endsWith(".docx") || MIME_DOCX.equals(lowerMime)) {
            return DocumentKind.DOCX;
        }
        if (lowerName.endsWith(".txt") || lowerMime.startsWith(MIME_TXT)) {
            return DocumentKind.TXT;
        }
        return null;
    }

    private static byte[] readDocumentBytes(MultipartFile file, DocumentKind kind) {
        if (file.getSize() > MAX_DOCUMENT_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document must be 5 MB or smaller.");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read the uploaded file.");
        }
        if (bytes.length == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a non-empty file.");
        }
        if (bytes.length > MAX_DOCUMENT_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document must be 5 MB or smaller.");
        }
        if (kind == DocumentKind.PDF && !startsWith(bytes, PDF_MAGIC)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid PDF file.");
        }
        if (kind == DocumentKind.DOCX && !startsWith(bytes, ZIP_MAGIC)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid DOCX file.");
        }
        if (kind == DocumentKind.TXT) {
            int limit = Math.min(bytes.length, TXT_SCAN_LIMIT);
            for (int i = 0; i < limit; i++) {
                if (bytes[i] == 0) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid TXT file.");
                }
            }
        }
        return bytes;
    }

    private static boolean startsWith(byte[] data, byte[] prefix) {
        if (data.length < prefix.length) {
            return false;
        }
        for (int i = 0; i < prefix.length; i++) {
            if (data[i] != prefix[i]) {
                return false;
            }
        }
        return true;
    }

    private static String folderOf(UUID serverId) {
        return "chat/" + serverId;
    }

    /** ImageUploadService đặt đuôi file theo nội dung thật của ảnh */
    private static String mimeTypeOf(String objectKey) {
        if (objectKey.endsWith(".png")) {
            return "image/png";
        }
        if (objectKey.endsWith(".webp")) {
            return "image/webp";
        }
        return "image/jpeg";
    }

    /** Bỏ đường dẫn, cắt tên quá dài */
    private static String safeFileName(String originalFileName, String fallback) {
        if (originalFileName == null || originalFileName.isBlank()) {
            return fallback;
        }
        String name = originalFileName.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).strip();
        if (name.isEmpty()) {
            return fallback;
        }
        return name.length() > MAX_FILE_NAME_LENGTH ? name.substring(0, MAX_FILE_NAME_LENGTH) : name;
    }

    private static ApiException invalidAttachments() {
        return new ApiException(HttpStatus.BAD_REQUEST, INVALID_ATTACHMENTS);
    }
}
