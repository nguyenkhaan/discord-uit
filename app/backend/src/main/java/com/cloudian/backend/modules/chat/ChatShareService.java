package com.cloudian.backend.modules.chat;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatShareRequest;
import com.cloudian.backend.modules.realtime.ChatMessageWriter;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageResponse;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;

import lombok.extern.slf4j.Slf4j;

/** Chia sẻ bài diễn đàn / tài liệu vào server: lưu tin có link rồi báo gateway phát cho phòng chat */
@Service
@Slf4j
public class ChatShareService {

    private static final int MAX_CONTENT_LENGTH = 2_000;

    private final ServerMembershipRepository membershipRepository;
    private final LinkedContentPreviewService previewService;
    private final ChatMessageWriter messageWriter;
    private final RealtimeGatewayClient gatewayClient;
    private final ServerRepository serverRepository;

    public ChatShareService(
            ServerMembershipRepository membershipRepository,
            LinkedContentPreviewService previewService,
            ChatMessageWriter messageWriter,
            RealtimeGatewayClient gatewayClient) {
        this(membershipRepository, previewService, messageWriter, gatewayClient, null);
    }

    @Autowired
    public ChatShareService(
            ServerMembershipRepository membershipRepository,
            LinkedContentPreviewService previewService,
            ChatMessageWriter messageWriter,
            RealtimeGatewayClient gatewayClient,
            ServerRepository serverRepository) {
        this.membershipRepository = membershipRepository;
        this.previewService = previewService;
        this.messageWriter = messageWriter;
        this.gatewayClient = gatewayClient;
        this.serverRepository = serverRepository;
    }

    public RealtimeChatMessageResponse share(UUID serverId, UUID senderUserId, ChatShareRequest request) {
        membershipRepository.findActiveRole(serverId, senderUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found."));
        if (serverRepository != null) {
            serverRepository.findByIdAndDeletedAtIsNull(serverId)
                    .filter(s -> s.getStatus() != ServerStatus.ACTIVE)
                    .ifPresent(s -> {
                        throw new ApiException(HttpStatus.CONFLICT, "Server is not active.");
                    });
        }
        previewService.requireShareable(request.contentType(), request.contentId());

        String contentText = request.contentText() == null ? "" : request.contentText().strip();
        if (contentText.length() > MAX_CONTENT_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid chat message.");
        }

        ChatMessage message = messageWriter.createOrGetLinked(
                serverId,
                senderUserId,
                request.clientRequestId(),
                contentText,
                request.contentType(),
                request.contentId());
        ChatLinkedContentPreview preview = message.getLinkedContentType() == null
                ? null
                : previewService.preview(message.getLinkedContentType(), message.getLinkedContentId());
        RealtimeChatMessageResponse response = RealtimeChatMessageResponse.from(message, List.of(), preview);

        // Tin đã lưu; gateway lỗi thì người khác thấy khi tải lại lịch sử
        try {
            gatewayClient.notifyChatCreated(response);
        } catch (RuntimeException exception) {
            log.warn("Could not broadcast shared message. serverId={}, messageId={}",
                    serverId, message.getId(), exception);
        }
        return response;
    }
}
