package com.cloudian.backend.modules.server.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ChatMessageType;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatMessageReplyPreview;
import com.cloudian.backend.modules.chat.dto.MessageReactionItemResponse;

public record ChatMessageHistoryItem(
        UUID messageId,
        UUID senderUserId,
        String contentText,
        ChatMessageType messageType,
        Instant createdAt,
        Instant editedAt,
        boolean deleted,
        ChatMessageReplyPreview replyTo,
        List<ChatAttachmentResponse> attachments,
        ChatLinkedContentPreview linkedContent,
        List<MessageReactionItemResponse> reactions) {

    /** Không kèm reaction */
    public ChatMessageHistoryItem(
            UUID messageId,
            UUID senderUserId,
            String contentText,
            ChatMessageType messageType,
            Instant createdAt,
            Instant editedAt,
            boolean deleted,
            ChatMessageReplyPreview replyTo,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent) {
        this(
                messageId,
                senderUserId,
                contentText,
                messageType,
                createdAt,
                editedAt,
                deleted,
                replyTo,
                attachments,
                linkedContent,
                List.of());
    }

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
        this(
                messageId,
                senderUserId,
                contentText,
                ChatMessageType.USER,
                createdAt,
                editedAt,
                deleted,
                replyTo,
                attachments,
                null,
                List.of());
    }

    public ChatMessageHistoryItem(
            UUID messageId,
            UUID senderUserId,
            String contentText,
            Instant createdAt,
            Instant editedAt,
            boolean deleted,
            ChatMessageReplyPreview replyTo,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent) {
        this(
                messageId,
                senderUserId,
                contentText,
                ChatMessageType.USER,
                createdAt,
                editedAt,
                deleted,
                replyTo,
                attachments,
                linkedContent,
                List.of());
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
        return from(message, attachments, linkedContent, List.of());
    }

    /** Tin đã thu hồi thì không trả reaction */
    public static ChatMessageHistoryItem from(
            ChatMessage message,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent,
            List<MessageReactionItemResponse> reactions) {
        boolean deleted = message.getDeletedAt() != null;

        return new ChatMessageHistoryItem(
                message.getId(),
                message.getSender().getId(),
                deleted ? null : message.getContentText(),
                message.getMessageType() == null ? ChatMessageType.USER : message.getMessageType(),
                message.getCreatedAt(),
                message.getEditedAt(),
                deleted,
                ChatMessageReplyPreview.of(message.getReplyTo()),
                deleted ? List.of() : attachments,
                deleted ? null : linkedContent,
                deleted ? List.of() : reactions);
    }
}