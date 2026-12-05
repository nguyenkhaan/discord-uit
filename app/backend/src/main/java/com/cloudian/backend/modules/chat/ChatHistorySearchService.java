package com.cloudian.backend.modules.chat;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.ChatMessageAttachment;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatMessageSearchResponse;
import com.cloudian.backend.modules.chat.dto.ServerAttachmentItemResponse;
import com.cloudian.backend.modules.chat.dto.ServerAttachmentPageResponse;
import com.cloudian.backend.modules.chat.dto.ServerMediaSummaryResponse;
import com.cloudian.backend.modules.chat.dto.ServerSharedLinkItemResponse;
import com.cloudian.backend.modules.chat.dto.ServerSharedLinkPageResponse;
import com.cloudian.backend.modules.server.dto.ChatMessageHistoryItem;
import com.cloudian.backend.repositories.ChatMessageAttachmentRepository;
import com.cloudian.backend.repositories.ChatMessageRepository;

import lombok.RequiredArgsConstructor;

/** Tìm kiếm tin nhắn và liệt kê ảnh/tệp/link trên toàn bộ lịch sử server */
@Service
@RequiredArgsConstructor
public class ChatHistorySearchService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final Pattern URL_PATTERN = Pattern.compile("https?://[^\\s<>\"']+");

    private final ChatMessageRepository chatMessageRepository;
    private final ChatMessageAttachmentRepository attachmentRepository;
    private final ChatAttachmentService attachmentService;
    private final LinkedContentPreviewService linkedContentPreviewService;

    @Transactional(readOnly = true)
    public ChatMessageSearchResponse searchMessages(UUID serverId, String rawQuery, int page, int size) {
        int safePage = normalizePage(page);
        int safeSize = normalizeSize(size);
        String query = rawQuery == null ? "" : rawQuery.trim();
        if (query.isEmpty()) {
            return new ChatMessageSearchResponse(List.of(), safePage, safeSize, 0, false);
        }

        Page<ChatMessage> result = chatMessageRepository.searchByServerId(
                serverId, query, PageRequest.of(safePage, safeSize));
        List<ChatMessage> messages = result.getContent();
        Map<UUID, List<ChatAttachmentResponse>> attachments = attachmentService.findByMessageIds(
                messages.stream().map(ChatMessage::getId).toList());
        Map<UUID, ChatLinkedContentPreview> linkedContents =
                linkedContentPreviewService.previewsFor(messages);

        List<ChatMessageHistoryItem> items = messages.stream()
                .map(message -> ChatMessageHistoryItem.from(
                        message,
                        attachments.getOrDefault(message.getId(), List.of()),
                        linkedContents.get(message.getId())))
                .toList();

        return new ChatMessageSearchResponse(
                items,
                safePage,
                safeSize,
                result.getTotalElements(),
                result.hasNext());
    }

    @Transactional(readOnly = true)
    public ServerMediaSummaryResponse getMediaSummary(UUID serverId) {
        long imageCount = attachmentRepository.countImagesByServerId(serverId);
        long fileCount = attachmentRepository.countFilesByServerId(serverId);
        long linkCount = chatMessageRepository.countLinkMessagesByServerId(serverId);
        return new ServerMediaSummaryResponse(imageCount, fileCount, linkCount);
    }

    @Transactional(readOnly = true)
    public ServerAttachmentPageResponse listAttachments(UUID serverId, String kind, int page, int size) {
        int safePage = normalizePage(page);
        int safeSize = normalizeSize(size);
        String normalizedKind = kind == null ? "image" : kind.trim().toLowerCase(Locale.ROOT);
        if (!normalizedKind.equals("image") && !normalizedKind.equals("file")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Attachment kind must be 'image' or 'file'.");
        }

        Page<ChatMessageAttachment> result = normalizedKind.equals("image")
                ? attachmentRepository.findImagesByServerId(serverId, PageRequest.of(safePage, safeSize))
                : attachmentRepository.findFilesByServerId(serverId, PageRequest.of(safePage, safeSize));

        List<ServerAttachmentItemResponse> items = result.getContent().stream()
                .map(this::toAttachmentItem)
                .toList();

        return new ServerAttachmentPageResponse(
                items,
                safePage,
                safeSize,
                result.getTotalElements(),
                result.hasNext());
    }

    @Transactional(readOnly = true)
    public ServerSharedLinkPageResponse listLinks(UUID serverId, int page, int size) {
        int safePage = normalizePage(page);
        int safeSize = normalizeSize(size);

        Page<ChatMessage> result = chatMessageRepository.findLinkMessagesByServerId(
                serverId, PageRequest.of(safePage, safeSize));
        List<ChatMessage> messages = result.getContent();
        Map<UUID, ChatLinkedContentPreview> linkedContents =
                linkedContentPreviewService.previewsFor(messages);

        List<ServerSharedLinkItemResponse> items = new ArrayList<>();
        for (ChatMessage message : messages) {
            if (message.getLinkedContentType() != null && message.getLinkedContentId() != null) {
                ChatLinkedContentPreview preview = linkedContents.get(message.getId());
                String route = message.getLinkedContentType() == MessageLinkType.FORUM_POST
                        ? "/forum/" + message.getLinkedContentId()
                        : "/documents/" + message.getLinkedContentId();
                String title = preview != null && preview.title() != null && !preview.title().isBlank()
                        ? preview.title()
                        : (message.getLinkedContentType() == MessageLinkType.FORUM_POST
                                ? "Bài viết diễn đàn"
                                : "Tài liệu chia sẻ");
                items.add(new ServerSharedLinkItemResponse(
                        message.getId(),
                        message.getSender().getId(),
                        route,
                        title,
                        message.getLinkedContentType(),
                        message.getLinkedContentId(),
                        message.getCreatedAt()));
            }
            String text = message.getContentText();
            if (text != null && !text.isBlank()) {
                Matcher matcher = URL_PATTERN.matcher(text);
                while (matcher.find()) {
                    String url = trimTrailingPunctuation(matcher.group());
                    if (!url.isEmpty()) {
                        items.add(new ServerSharedLinkItemResponse(
                                message.getId(),
                                message.getSender().getId(),
                                url,
                                url,
                                null,
                                null,
                                message.getCreatedAt()));
                    }
                }
            }
        }

        return new ServerSharedLinkPageResponse(
                items,
                safePage,
                safeSize,
                result.getTotalElements(),
                result.hasNext());
    }

    private ServerAttachmentItemResponse toAttachmentItem(ChatMessageAttachment attachment) {
        Media media = attachment.getMedia();
        ChatMessage message = attachment.getMessage();
        return new ServerAttachmentItemResponse(
                media.getId(),
                message.getId(),
                message.getSender().getId(),
                attachmentService.viewUrl(media.getObjectKey()),
                media.getFileName(),
                media.getMimeType(),
                media.getSizeBytes(),
                message.getCreatedAt());
    }

    private static int normalizePage(int page) {
        if (page < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Page must be 0 or greater.");
        }
        return page;
    }

    private static int normalizeSize(int size) {
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Size must be between 1 and " + MAX_PAGE_SIZE + ".");
        }
        return size;
    }

    private static String trimTrailingPunctuation(String rawUrl) {
        int end = rawUrl.length();
        while (end > 0) {
            char c = rawUrl.charAt(end - 1);
            if (c == '.' || c == ',' || c == ';' || c == ')' || c == ']' || c == '!' || c == '?') {
                end--;
            } else {
                break;
            }
        }
        return rawUrl.substring(0, end);
    }
}
