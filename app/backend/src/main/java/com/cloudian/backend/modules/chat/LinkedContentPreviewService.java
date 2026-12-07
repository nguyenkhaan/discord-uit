package com.cloudian.backend.modules.chat;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.forum.ForumContent;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;

import lombok.RequiredArgsConstructor;

/** Xem trước nội dung được chia sẻ vào chat; chỉ bài đã duyệt và tài liệu công khai mới hiện */
@Service
@RequiredArgsConstructor
public class LinkedContentPreviewService {

    private static final int MAX_EXCERPT_LENGTH = 200;

    private final ForumPostRepository postRepository;
    private final DocumentRepository documentRepository;

    /** Xem trước một nội dung */
    @Transactional(readOnly = true)
    public ChatLinkedContentPreview preview(MessageLinkType type, UUID id) {
        return switch (type) {
            case FORUM_POST -> postRepository.findById(id)
                    .map(this::toPreview)
                    .orElse(ChatLinkedContentPreview.unavailable(type, id));
            case DOCUMENT -> documentRepository.findById(id)
                    .map(this::toPreview)
                    .orElse(ChatLinkedContentPreview.unavailable(type, id));
        };
    }

    /** Nội dung phải còn công khai mới được chia sẻ */
    @Transactional(readOnly = true)
    public ChatLinkedContentPreview requireShareable(MessageLinkType type, UUID id) {
        ChatLinkedContentPreview preview = preview(type, id);
        if (!preview.available()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Shared content is not available.");
        }
        return preview;
    }

    /** Xem trước cho cả trang tin nhắn, theo messageId; tin đã thu hồi hoặc không có link thì bỏ qua */
    @Transactional(readOnly = true)
    public Map<UUID, ChatLinkedContentPreview> previewsFor(Collection<ChatMessage> messages) {
        List<ChatMessage> linked = messages.stream()
                .filter(message -> message.getDeletedAt() == null)
                .filter(message -> message.getLinkedContentType() != null && message.getLinkedContentId() != null)
                .toList();
        if (linked.isEmpty()) {
            return Map.of();
        }

        Map<UUID, ChatLinkedContentPreview> posts = load(linked, MessageLinkType.FORUM_POST,
                ids -> postRepository.findAllById(ids).stream()
                        .collect(Collectors.toMap(ForumPost::getId, this::toPreview)));
        Map<UUID, ChatLinkedContentPreview> documents = load(linked, MessageLinkType.DOCUMENT,
                ids -> documentRepository.findAllById(ids).stream()
                        .collect(Collectors.toMap(Document::getId, this::toPreview)));

        return linked.stream().collect(Collectors.toMap(
                ChatMessage::getId,
                message -> {
                    Map<UUID, ChatLinkedContentPreview> source =
                            message.getLinkedContentType() == MessageLinkType.FORUM_POST ? posts : documents;
                    return source.getOrDefault(
                            message.getLinkedContentId(),
                            ChatLinkedContentPreview.unavailable(
                                    message.getLinkedContentType(), message.getLinkedContentId()));
                }));
    }

    private static Map<UUID, ChatLinkedContentPreview> load(
            List<ChatMessage> messages,
            MessageLinkType type,
            Function<List<UUID>, Map<UUID, ChatLinkedContentPreview>> loader) {
        List<UUID> ids = messages.stream()
                .filter(message -> message.getLinkedContentType() == type)
                .map(ChatMessage::getLinkedContentId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        return ids.isEmpty() ? Map.of() : loader.apply(ids);
    }

    private ChatLinkedContentPreview toPreview(ForumPost post) {
        if (post.getDeletedAt() != null || post.getStatus() != ForumPostStatus.APPROVED) {
            return ChatLinkedContentPreview.unavailable(MessageLinkType.FORUM_POST, post.getId());
        }
        return new ChatLinkedContentPreview(
                MessageLinkType.FORUM_POST,
                post.getId(),
                null,
                post.getTitle(),
                shorten(ForumContent.excerpt(post.getContent())),
                true);
    }

    private ChatLinkedContentPreview toPreview(Document document) {
        if (document.getVisibilityStatus() != DocumentVisibilityStatus.PUBLIC || document.getRemovedAt() != null) {
            return ChatLinkedContentPreview.unavailable(MessageLinkType.DOCUMENT, document.getId());
        }
        return new ChatLinkedContentPreview(
                MessageLinkType.DOCUMENT,
                document.getId(),
                document.getSlug(),
                document.getTitle(),
                shorten(document.getDescription()),
                true);
    }

    private static String shorten(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        String value = text.strip();
        return value.length() <= MAX_EXCERPT_LENGTH ? value : value.substring(0, MAX_EXCERPT_LENGTH - 1) + "…";
    }
}
