package com.cloudian.backend.modules.call;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.cloudian.backend.commons.enums.CallStatus;
import com.cloudian.backend.commons.enums.ChatMessageType;
import com.cloudian.backend.commons.enums.ServerMemberRole;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.models.CallParticipation;
import com.cloudian.backend.models.CallSession;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.chat.RealtimeGatewayClient;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageResponse;
import com.cloudian.backend.repositories.CallParticipationRepository;
import com.cloudian.backend.repositories.CallSessionRepository;
import com.cloudian.backend.repositories.ChatMessageRepository;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class CallSessionSystemMessageTests {

    @Mock
    private CallSessionRepository callSessionRepository;
    @Mock
    private CallParticipationRepository callParticipationRepository;
    @Mock
    private ServerRepository serverRepository;
    @Mock
    private ServerMembershipRepository serverMembershipRepository;
    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private CallEventService callEventService;
    @Mock
    private ChatMessageRepository chatMessageRepository;
    @Mock
    private RealtimeGatewayClient realtimeGatewayClient;

    private CallSessionService service;

    @BeforeEach
    void setUp() {
        service = new CallSessionService(
                callSessionRepository,
                callParticipationRepository,
                serverRepository,
                serverMembershipRepository,
                userAccountRepository,
                callEventService,
                chatMessageRepository,
                realtimeGatewayClient);
    }

    @AfterEach
    void tearDown() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void startCallWritesCallStartedMessageAndBroadcastsOnlyAfterCommit() {
        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        Server server = activeServer(serverId);
        UserAccount coordinator = user(userId);

        when(serverRepository.findByIdAndDeletedAtIsNullForUpdate(serverId)).thenReturn(Optional.of(server));
        when(serverMembershipRepository.findActiveRole(serverId, userId))
                .thenReturn(Optional.of(ServerMemberRole.MEMBER));
        when(callSessionRepository.existsByServer_IdAndStatus(serverId, CallStatus.ACTIVE)).thenReturn(false);
        when(userAccountRepository.getReferenceById(userId)).thenReturn(coordinator);
        when(callSessionRepository.save(any(CallSession.class))).thenAnswer(inv -> {
            CallSession s = inv.getArgument(0);
            s.setId(UUID.randomUUID());
            return s;
        });
        when(chatMessageRepository.save(any(ChatMessage.class))).thenAnswer(inv -> {
            ChatMessage m = inv.getArgument(0);
            m.setId(UUID.randomUUID());
            return m;
        });

        TransactionSynchronizationManager.initSynchronization();
        service.startCall(serverId, userId, "call-room-1");

        // Must NOT call HTTP gateway before commit!
        verify(realtimeGatewayClient, never()).notifyChatCreated(any());

        ArgumentCaptor<ChatMessage> msgCaptor = ArgumentCaptor.forClass(ChatMessage.class);
        verify(chatMessageRepository).save(msgCaptor.capture());
        assertThat(msgCaptor.getValue().getMessageType()).isEqualTo(ChatMessageType.CALL_STARTED);
        assertThat(msgCaptor.getValue().getSender().getId()).isEqualTo(userId);
        assertThat(msgCaptor.getValue().getClientRequestId()).isNotNull();

        // Trigger afterCommit callbacks
        for (TransactionSynchronization sync : TransactionSynchronizationManager.getSynchronizations()) {
            sync.afterCommit();
        }
        ArgumentCaptor<RealtimeChatMessageResponse> dtoCaptor =
                ArgumentCaptor.forClass(RealtimeChatMessageResponse.class);
        verify(realtimeGatewayClient).notifyChatCreated(dtoCaptor.capture());
        assertThat(dtoCaptor.getValue().messageType()).isEqualTo(ChatMessageType.CALL_STARTED);
    }

    @Test
    void allFourCallEndingBranchesWriteCallEndedMessageWithDuration() {
        UUID serverId = UUID.randomUUID();
        UUID coordinatorId = UUID.randomUUID();
        Server server = activeServer(serverId);
        UserAccount coordinator = user(coordinatorId);
        Instant startedAt = Instant.now().minusSeconds(125);

        when(serverRepository.findByIdAndDeletedAtIsNullForUpdate(serverId)).thenReturn(Optional.of(server));
        when(chatMessageRepository.save(any(ChatMessage.class))).thenAnswer(inv -> {
            ChatMessage m = inv.getArgument(0);
            m.setId(UUID.randomUUID());
            return m;
        });

        // 1. endCall
        CallSession session1 = activeCall(server, coordinator, "room-1", startedAt);
        when(callSessionRepository.findByServer_IdAndStatus(serverId, CallStatus.ACTIVE))
                .thenReturn(Optional.of(session1));
        when(callParticipationRepository.findAllByCallSession_IdAndLeftAtIsNullOrderByJoinedAtAsc(session1.getId()))
                .thenReturn(List.of());
        service.endCall(serverId, coordinatorId);

        // 2. leaveCall (last participant)
        CallSession session2 = activeCall(server, coordinator, "room-2", startedAt);
        CallParticipation p2 = new CallParticipation();
        p2.setCallSession(session2);
        p2.setUser(coordinator);
        when(callSessionRepository.findByServer_IdAndStatus(serverId, CallStatus.ACTIVE))
                .thenReturn(Optional.of(session2));
        when(callParticipationRepository.findByCallSession_IdAndUser_IdAndLeftAtIsNull(session2.getId(), coordinatorId))
                .thenReturn(Optional.of(p2));
        when(callParticipationRepository.countByCallSession_IdAndLeftAtIsNull(session2.getId())).thenReturn(0L);
        service.leaveCall(serverId, coordinatorId);

        // 3. handleParticipantLeftWebhook (last participant)
        CallSession session3 = activeCall(server, coordinator, "room-3", startedAt);
        CallParticipation p3 = new CallParticipation();
        p3.setCallSession(session3);
        p3.setUser(coordinator);
        Instant joinedAt = startedAt.plusSeconds(1);
        Instant leftAt = startedAt.plusSeconds(90);
        p3.setJoinedAt(joinedAt);
        when(callSessionRepository.findByLivekitRoomNameAndStatus("room-3", CallStatus.ACTIVE))
                .thenReturn(Optional.of(session3));
        when(callParticipationRepository.findByCallSession_IdAndUser_IdAndJoinedAt(
                session3.getId(), coordinatorId, joinedAt)).thenReturn(Optional.of(p3));
        when(callParticipationRepository.countByCallSession_IdAndLeftAtIsNull(session3.getId())).thenReturn(0L);
        service.handleParticipantLeftWebhook("room-3", coordinatorId, joinedAt, leftAt);

        // 4. handleRoomFinishedWebhook
        CallSession session4 = activeCall(server, coordinator, "room-4", startedAt);
        when(callSessionRepository.findByLivekitRoomNameAndStatus("room-4", CallStatus.ACTIVE))
                .thenReturn(Optional.of(session4));
        when(callParticipationRepository.findAllByCallSession_IdAndLeftAtIsNullOrderByJoinedAtAsc(session4.getId()))
                .thenReturn(List.of());
        service.handleRoomFinishedWebhook("room-4");

        ArgumentCaptor<ChatMessage> captor = ArgumentCaptor.forClass(ChatMessage.class);
        verify(chatMessageRepository, org.mockito.Mockito.times(4)).save(captor.capture());
        assertThat(captor.getAllValues())
                .allSatisfy(msg -> {
                    assertThat(msg.getMessageType()).isEqualTo(ChatMessageType.CALL_ENDED);
                    assertThat(msg.getContentText()).startsWith("Cuộc gọi đã kết thúc · ");
                });
    }

    private static Server activeServer(UUID id) {
        Server server = new Server();
        server.setId(id);
        server.setStatus(ServerStatus.ACTIVE);
        return server;
    }

    private static UserAccount user(UUID id) {
        UserAccount user = new UserAccount();
        user.setId(id);
        return user;
    }

    private static CallSession activeCall(Server server, UserAccount coordinator, String roomName, Instant startedAt) {
        CallSession session = new CallSession();
        session.setId(UUID.randomUUID());
        session.setServer(server);
        session.setCoordinator(coordinator);
        session.setStatus(CallStatus.ACTIVE);
        session.setLivekitRoomName(roomName);
        session.setStartedAt(startedAt);
        return session;
    }
}
