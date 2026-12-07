package com.cloudian.backend.modules.call;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.cloudian.backend.configs.LiveKitProperties;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.CallParticipation;
import com.cloudian.backend.models.CallSession;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.call.dto.ActiveCallResponse;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CallParticipationRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import livekit.LivekitModels.ParticipantInfo;

@ExtendWith(MockitoExtension.class)
class CallSessionLiveKitServiceTests {

    @Mock
    private CallSessionService callSessionService;

    @Mock
    private LiveKitRoomService liveKitRoomService;

    @Mock
    private LiveKitTokenService liveKitTokenService;

    @Mock
    private LiveKitProperties liveKitProperties;

    @Mock
    private CallParticipationRepository callParticipationRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private UserProfileImageService userProfileImageService;

    private CallSessionLiveKitService service;

    @BeforeEach
    void setUp() {
        service = new CallSessionLiveKitService(
                callSessionService,
                liveKitRoomService,
                liveKitTokenService,
                liveKitProperties,
                callParticipationRepository,
                userAccountRepository,
                userProfileImageService);
    }

    @Test
    void getActiveCallPopulatesSignedAvatarUrlForParticipants() {
        UUID serverId = UUID.randomUUID();
        UUID viewerId = UUID.randomUUID();
        UUID callId = UUID.randomUUID();
        UUID userAId = UUID.randomUUID();
        UUID userBId = UUID.randomUUID();

        UserAccount userA = user(userAId, "Nguyen Van A", "user-avatars/a.png");
        UserAccount userB = user(userBId, "Tran Thi B", "user-avatars/b.png");

        CallSession session = new CallSession();
        session.setId(callId);
        session.setLivekitRoomName("call-room-1");
        session.setStartedAt(Instant.parse("2026-12-05T11:00:00Z"));
        session.setCoordinator(userA);

        ParticipantInfo infoA = ParticipantInfo.newBuilder()
                .setIdentity(userAId.toString())
                .setName("Nguyen Van A")
                .build();
        ParticipantInfo infoB = ParticipantInfo.newBuilder()
                .setIdentity(userBId.toString())
                .build();

        when(callSessionService.findActiveCallForMember(serverId, viewerId)).thenReturn(Optional.of(session));
        when(liveKitRoomService.listParticipants("call-room-1")).thenReturn(List.of(infoA, infoB));
        when(userAccountRepository.findAllById(any())).thenReturn(List.of(userA, userB));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/a.png"))
                .thenReturn("https://cdn.example/a.png");
        when(userProfileImageService.resolveAvatarUrl("user-avatars/b.png"))
                .thenThrow(new StorageException("presign failed", new RuntimeException()));

        Optional<ActiveCallResponse> result = service.getActiveCall(serverId, viewerId);

        assertThat(result).isPresent();
        ActiveCallResponse response = result.get();
        assertThat(response.participantCount()).isEqualTo(2);
        assertThat(response.participants()).containsExactly(
                new ActiveCallResponse.Participant(userAId, "Nguyen Van A", "https://cdn.example/a.png"),
                new ActiveCallResponse.Participant(userBId, "Tran Thi B", null));
    }

    @Test
    void getActiveCallFallsBackToDbParticipantsWithAvatarWhenLiveKitFails() {
        UUID serverId = UUID.randomUUID();
        UUID viewerId = UUID.randomUUID();
        UUID callId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        UserAccount user = user(userId, "Le Van C", "user-avatars/c.png");
        CallSession session = new CallSession();
        session.setId(callId);
        session.setLivekitRoomName("call-room-2");
        session.setStartedAt(Instant.parse("2026-12-05T11:10:00Z"));
        session.setCoordinator(user);

        CallParticipation participation = new CallParticipation();
        participation.setCallSession(session);
        participation.setUser(user);

        when(callSessionService.findActiveCallForMember(serverId, viewerId)).thenReturn(Optional.of(session));
        when(liveKitRoomService.listParticipants("call-room-2")).thenThrow(new RuntimeException("LiveKit down"));
        when(callParticipationRepository.findAllByCallSession_IdAndLeftAtIsNullOrderByJoinedAtAsc(callId))
                .thenReturn(List.of(participation));
        when(userAccountRepository.findAllById(any())).thenReturn(List.of(user));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/c.png"))
                .thenReturn("https://cdn.example/c.png");

        Optional<ActiveCallResponse> result = service.getActiveCall(serverId, viewerId);

        assertThat(result).isPresent();
        assertThat(result.get().participants()).containsExactly(
                new ActiveCallResponse.Participant(userId, "Le Van C", "https://cdn.example/c.png"));
    }

    private static UserAccount user(UUID id, String fullName, String avatarUrl) {
        UserAccount account = new UserAccount();
        account.setId(id);
        account.setFullName(fullName);
        account.setAvatarUrl(avatarUrl);
        return account;
    }
}
