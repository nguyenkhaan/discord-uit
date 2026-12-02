package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatMessageReplyPreview;

public record ChatMessageHistoryItem(
        UUID messageId,
        UUID senderUserId,
        String contentText,
        Instant createdAt,
        Instant editedAt,
        boolean deleted,
        ChatMessageReplyPreview replyTo,
        List<ChatAttachmentResponse> attachments,
        ChatLinkedContentPreview linkedContent) {

    /** Tin không chia sẻ nội dung */
    public ChatMessageHistoryItem(
            UUID messageId,
            UUID senderUserId,
            String contentText,
            Instant createdAt,
            Instant editedAt,
            boolean deleted,
            ChatMessageReplyPreview replyTo,
            List<ChatAttachmentResponse> attachments) {
        this(messageId, senderUserId, contentText, createdAt, editedAt, deleted, replyTo, attachments, null);
    }

    public static ChatMessageHistoryItem from(ChatMessage message) {
        return from(message, List.of());
    }

    /** Tin đã thu hồi thì ẩn cả chữ lẫn ảnh */
    public static ChatMessageHistoryItem from(
            ChatMessage message,
            List<ChatAttachmentResponse> attachments) {
        return from(message, attachments, null);
    }

    /** Tin đã thu hồi thì ẩn cả xem trước nội dung chia sẻ */
    public static ChatMessageHistoryItem from(
            ChatMessage message,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent) {
        boolean deleted = message.getDeletedAt() != null;

        return new ChatMessageHistoryItem(
                message.getId(),
                message.getSender().getId(),
                deleted ? null : message.getContentText(),
                message.getCreatedAt(),
                message.getEditedAt(),
                deleted,
                ChatMessageReplyPreview.of(message.getReplyTo()),
                deleted ? List.of() : attachments,
                deleted ? null : linkedContent);
    }
}
