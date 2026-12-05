package com.cloudian.backend.modules.realtime;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.chat.ChatAttachmentService;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageRequest;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageResponse;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;

@Service
public class RealtimeChatMessageService {

    private static final int MAX_CONTENT_LENGTH = 2_000;
    private static final String SERVER_NOT_FOUND = "Server not found.";
    private static final String INVALID_MESSAGE = "Invalid chat message.";

    private final ServerMembershipRepository membershipRepository;
    private final ChatMessageWriter messageWriter;
    private final ChatAttachmentService attachmentService;
    private final ServerRepository serverRepository;

    public RealtimeChatMessageService(
            ServerMembershipRepository membershipRepository,
            ChatMessageWriter messageWriter,
            ChatAttachmentService attachmentService) {
        this(membershipRepository, messageWriter, attachmentService, null);
    }

    @Autowired
    public RealtimeChatMessageService(
            ServerMembershipRepository membershipRepository,
            ChatMessageWriter messageWriter,
            ChatAttachmentService attachmentService,
            ServerRepository serverRepository) {
        this.membershipRepository = membershipRepository;
        this.messageWriter = messageWriter;
        this.attachmentService = attachmentService;
        this.serverRepository = serverRepository;
    }

    public RealtimeChatMessageResponse createOrGet(
            UUID serverId,
            UUID senderUserId,
            RealtimeChatMessageRequest request) {
        String contentText = validateAndNormalize(request);

        membershipRepository
                .findActiveRole(serverId, senderUserId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        SERVER_NOT_FOUND));

        if (serverRepository != null) {
            serverRepository.findByIdAndDeletedAtIsNull(serverId)
                    .filter(s -> s.getStatus() != ServerStatus.ACTIVE)
                    .ifPresent(s -> {
                        throw new ApiException(HttpStatus.CONFLICT, "Server is not active.");
                    });
        }

        List<UUID> mediaIds = request.attachmentMediaIdsOrEmpty();
        if (!mediaIds.isEmpty()) {
            ChatMessage message = messageWriter.createOrGet(
                    serverId,
                    senderUserId,
                    request.clientRequestId(),
                    contentText,
                    request.replyToMessageId(),
                    () -> attachmentService.resolveForSend(serverId, senderUserId, mediaIds));
            return RealtimeChatMessageResponse.from(
                    message,
                    attachmentService.findByMessageId(message.getId()));
        }

        ChatMessage message = request.replyToMessageId() == null
                ? messageWriter.createOrGet(
                        serverId,
                        senderUserId,
                        request.clientRequestId(),
                        contentText)
                : messageWriter.createOrGet(
                        serverId,
                        senderUserId,
                        request.clientRequestId(),
                        contentText,
                        request.replyToMessageId());

        return RealtimeChatMessageResponse.from(message);
    }

    private String validateAndNormalize(RealtimeChatMessageRequest request) {
        if (request == null || request.clientRequestId() == null) {
            throw invalidMessage();
        }

        String contentText = request.contentText();

        if (contentText == null) {
            throw invalidMessage();
        }

        String normalizedContent = contentText.trim();

        // Tin chỉ có ảnh thì được để trống chữ
        boolean hasAttachments = !request.attachmentMediaIdsOrEmpty().isEmpty();
        if ((normalizedContent.isEmpty() && !hasAttachments)
                || normalizedContent.length() > MAX_CONTENT_LENGTH) {
            throw invalidMessage();
        }

        return normalizedContent;
    }

    private ApiException invalidMessage() {
        return new ApiException(HttpStatus.BAD_REQUEST, INVALID_MESSAGE);
    }
}
