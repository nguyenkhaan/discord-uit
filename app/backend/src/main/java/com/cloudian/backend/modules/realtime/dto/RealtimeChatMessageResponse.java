package com.cloudian.backend.modules.realtime.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ChatMessageType;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatMessageReplyPreview;

public record RealtimeChatMessageResponse(
        UUID messageId,
        UUID serverId,
        UUID senderUserId,
        UUID clientRequestId,
        String contentText,
        Instant createdAt,
        ChatMessageReplyPreview replyTo,
        List<ChatAttachmentResponse> attachments,
        ChatLinkedContentPreview linkedContent,
        ChatMessageType messageType) {

    public RealtimeChatMessageResponse(
            UUID messageId,
            UUID serverId,
            UUID senderUserId,
            UUID clientRequestId,
            String contentText,
            Instant createdAt,
            ChatMessageReplyPreview replyTo,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent) {
        this(
                messageId,
                serverId,
                senderUserId,
                clientRequestId,
                contentText,
                createdAt,
                replyTo,
                attachments,
                linkedContent,
                ChatMessageType.USER);
    }

    /** Tin không chia sẻ nội dung */
    public RealtimeChatMessageResponse(
            UUID messageId,
            UUID serverId,
            UUID senderUserId,
            UUID clientRequestId,
            String contentText,
            Instant createdAt,
            ChatMessageReplyPreview replyTo,
            List<ChatAttachmentResponse> attachments) {
        this(messageId, serverId, senderUserId, clientRequestId, contentText, createdAt, replyTo, attachments, null);
    }

    /** Tin không reply, không ảnh */
    public RealtimeChatMessageResponse(
            UUID messageId,
            UUID serverId,
            UUID senderUserId,
            UUID clientRequestId,
            String contentText,
            Instant createdAt) {
        this(messageId, serverId, senderUserId, clientRequestId, contentText, createdAt, null, List.of());
    }

    /** Tin không ảnh */
    public RealtimeChatMessageResponse(
            UUID messageId,
            UUID serverId,
            UUID senderUserId,
            UUID clientRequestId,
            String contentText,
            Instant createdAt,
            ChatMessageReplyPreview replyTo) {
        this(messageId, serverId, senderUserId, clientRequestId, contentText, createdAt, replyTo, List.of());
    }

    public static RealtimeChatMessageResponse from(ChatMessage message) {
        return from(message, List.of());
    }

    public static RealtimeChatMessageResponse from(
            ChatMessage message,
            List<ChatAttachmentResponse> attachments) {
        return from(message, attachments, null);
    }

    /** Tin kèm xem trước nội dung được chia sẻ */
    public static RealtimeChatMessageResponse from(
            ChatMessage message,
            List<ChatAttachmentResponse> attachments,
            ChatLinkedContentPreview linkedContent) {
        return new RealtimeChatMessageResponse(
                message.getId(),
                message.getServer().getId(),
                message.getSender().getId(),
                message.getClientRequestId(),
                message.getContentText(),
                message.getCreatedAt(),
                ChatMessageReplyPreview.of(message.getReplyTo()),
                attachments,
                linkedContent,
                message.getMessageType() == null ? ChatMessageType.USER : message.getMessageType());
    }
}
