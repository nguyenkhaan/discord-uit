package com.cloudian.backend.modules.server;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.commons.enums.ServerMemberRole;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.chat.ChatAttachmentService;
import com.cloudian.backend.modules.chat.ChatMessageCommandService;
import com.cloudian.backend.modules.chat.ChatShareService;
import com.cloudian.backend.modules.chat.LinkedContentPreviewService;
import com.cloudian.backend.modules.chat.MessageReactionService;
import com.cloudian.backend.modules.chat.RealtimeGatewayClient;
import com.cloudian.backend.modules.chat.dto.ChatShareRequest;
import com.cloudian.backend.modules.chat.messaging.ChatMessageEventWriter;
import com.cloudian.backend.modules.notification.NotificationService;
import com.cloudian.backend.modules.realtime.ChatMessageWriter;
import com.cloudian.backend.modules.realtime.RealtimeChatMessageService;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageRequest;
import com.cloudian.backend.modules.serverinvite.directinvite.DirectInviteService;
import com.cloudian.backend.modules.serverinvite.directinvite.dto.CreateDirectInviteRequest;
import com.cloudian.backend.modules.serverinvite.invitelink.InviteLinkService;
import com.cloudian.backend.modules.serverinvite.invitelink.dto.CreateInviteLinkRequest;
import com.cloudian.backend.modules.serverinvite.messaging.ServerInviteEventWriter;
import com.cloudian.backend.repositories.ChatMessageAttachmentRepository;
import com.cloudian.backend.repositories.ChatMessageRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.MessageReactionRepository;
import com.cloudian.backend.repositories.ReactIconRepository;
import com.cloudian.backend.repositories.ServerInviteRepository;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

@ExtendWith(MockitoExtension.class)
class ServerStatusEnforcementTest {

    @Mock
    private ServerRepository serverRepository;
    @Mock
    private ServerMembershipRepository membershipRepository;
    @Mock
    private ChatMessageRepository chatMessageRepository;
    @Mock
    private ChatMessageWriter chatMessageWriter;
    @Mock
    private ChatAttachmentService chatAttachmentServiceMock;
    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private ChatMessageEventWriter chatMessageEventWriter;
    @Mock
    private ImageUploadService imageUploadService;
    @Mock
    private StorageService storageService;
    @Mock
    private MediaRepository mediaRepository;
    @Mock
    private ChatMessageAttachmentRepository chatMessageAttachmentRepository;
    @Mock
    private LinkedContentPreviewService linkedContentPreviewService;
    @Mock
    private RealtimeGatewayClient realtimeGatewayClient;
    @Mock
    private ReactIconRepository reactIconRepository;
    @Mock
    private MessageReactionRepository messageReactionRepository;
    @Mock
    private ApplicationEventPublisher eventPublisher;
    @Mock
    private ServerInviteRepository serverInviteRepository;
    @Mock
    private NotificationService notificationService;
    @Mock
    private ServerInviteEventWriter serverInviteEventWriter;

    @Test
    void blocksChatSendAttachmentShareEditReactionAndInvitesWhenServerLocked() {
        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID messageId = UUID.randomUUID();

        Server locked = new Server();
        locked.setId(serverId);
        locked.setStatus(ServerStatus.LOCKED);

        UserAccount sender = new UserAccount();
        sender.setId(userId);
        ChatMessage message = new ChatMessage();
        message.setId(messageId);
        message.setServer(locked);
        message.setSender(sender);

        when(membershipRepository.findActiveRole(serverId, userId))
                .thenReturn(Optional.of(ServerMemberRole.OWNER));
        when(serverRepository.findByIdAndDeletedAtIsNull(serverId)).thenReturn(Optional.of(locked));
        when(serverRepository.findByIdAndDeletedAtIsNullForUpdate(serverId)).thenReturn(Optional.of(locked));
        when(chatMessageRepository.findByIdAndServerIdForUpdate(serverId, messageId))
                .thenReturn(Optional.of(message));

        // 1. RealtimeChatMessageService.createOrGet
        RealtimeChatMessageService realtimeService = new RealtimeChatMessageService(
                membershipRepository, chatMessageWriter, chatAttachmentServiceMock, serverRepository);
        assertConflict(() -> realtimeService.createOrGet(
                serverId, userId, new RealtimeChatMessageRequest(UUID.randomUUID(), "hello")));

        // 2. ChatMessageCommandService.edit & delete
        ChatMessageCommandService commandService = new ChatMessageCommandService(
                chatMessageRepository, membershipRepository, userAccountRepository, chatMessageEventWriter);
        assertConflict(() -> commandService.edit(serverId, messageId, userId, "edited"));
        assertConflict(() -> commandService.delete(serverId, messageId, userId, null));

        // 3. ChatAttachmentService.upload
        ChatAttachmentService attachmentService = new ChatAttachmentService(
                imageUploadService, storageService, mediaRepository,
                chatMessageAttachmentRepository, userAccountRepository, serverRepository);
        assertConflict(() -> attachmentService.upload(
                serverId, userId, new MockMultipartFile("file", "a.txt", "text/plain", "hi".getBytes())));

        // 4. ChatShareService.share
        ChatShareService shareService = new ChatShareService(
                membershipRepository, linkedContentPreviewService, chatMessageWriter,
                realtimeGatewayClient, serverRepository);
        assertConflict(() -> shareService.share(
                serverId, userId, new ChatShareRequest(UUID.randomUUID(), MessageLinkType.DOCUMENT, UUID.randomUUID(), "")));

        // 5. MessageReactionService.addReaction
        MessageReactionService reactionService = new MessageReactionService(
                chatMessageRepository, membershipRepository, reactIconRepository,
                messageReactionRepository, eventPublisher);
        assertConflict(() -> reactionService.addReaction(serverId, messageId, userId, UUID.randomUUID()));

        // 6. DirectInviteService.createDirectInvite
        DirectInviteService directInviteService = new DirectInviteService(
                serverInviteRepository, serverRepository, membershipRepository,
                userAccountRepository, notificationService, serverInviteEventWriter);
        assertConflict(() -> directInviteService.createDirectInvite(
                serverId, userId, new CreateDirectInviteRequest(UUID.randomUUID())));

        // 7. InviteLinkService.createInviteLink
        InviteLinkService inviteLinkService = new InviteLinkService(
                serverInviteRepository, serverRepository, membershipRepository,
                userAccountRepository, serverInviteEventWriter);
        assertConflict(() -> inviteLinkService.createInviteLink(
                serverId, userId, new CreateInviteLinkRequest(5, null)));
    }

    private static void assertConflict(Runnable action) {
        assertThatThrownBy(action::run)
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);
    }
}
