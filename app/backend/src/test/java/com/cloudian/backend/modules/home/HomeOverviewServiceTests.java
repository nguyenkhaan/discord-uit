package com.cloudian.backend.modules.home;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.cloudian.backend.models.CallSession;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.modules.home.dto.HomeActiveCallResponse;
import com.cloudian.backend.modules.home.dto.HomeOverviewResponse;
import com.cloudian.backend.modules.realtime.PresenceService;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CallParticipationRepository;
import com.cloudian.backend.repositories.CallSessionRepository;
import com.cloudian.backend.repositories.HomeQueryRepository;

@ExtendWith(MockitoExtension.class)
class HomeOverviewServiceTests {

    @Mock
    private HomeQueryRepository homeQueryRepository;

    @Mock
    private PresenceService presenceService;

    @Mock
    private UserProfileImageService userProfileImageService;

    @Mock
    private CallSessionRepository callSessionRepository;

    @Mock
    private CallParticipationRepository callParticipationRepository;

    private HomeOverviewService service;

    @BeforeEach
    void setUp() {
        service = new HomeOverviewService(
                homeQueryRepository,
                presenceService,
                userProfileImageService,
                callSessionRepository,
                callParticipationRepository);
    }

    @Test
    void overviewReturnsPostgresActiveCallsWithStartedAtAndParticipantCount() {
        UUID userId = UUID.randomUUID();
        UUID serverAId = UUID.randomUUID();
        UUID serverBId = UUID.randomUUID();
        UUID callAId = UUID.randomUUID();
        UUID callBId = UUID.randomUUID();
        Instant startedA = Instant.parse("2026-12-05T10:00:00Z");
        Instant startedB = Instant.parse("2026-12-05T10:15:00Z");

        CallSession sessionA = activeSession(callAId, serverAId, startedA);
        CallSession sessionB = activeSession(callBId, serverBId, startedB);

        CallParticipationRepository.CallParticipantCount countA = mock(
                CallParticipationRepository.CallParticipantCount.class);
        when(countA.getCallSessionId()).thenReturn(callAId);
        when(countA.getParticipantCount()).thenReturn(4L);

        when(homeQueryRepository.findRecentMessagesInMyServers(eq(userId), any())).thenReturn(List.of());
        when(homeQueryRepository.findPeersInMyServers(userId)).thenReturn(List.of());
        when(callSessionRepository.findActiveCallsInUserServers(userId)).thenReturn(List.of(sessionA, sessionB));
        when(callParticipationRepository.countActiveParticipantsByCallSessionIds(List.of(callAId, callBId)))
                .thenReturn(List.of(countA));

        HomeOverviewResponse response = service.overview(userId);

        assertThat(response.callingServerIds()).containsExactly(serverAId, serverBId);
        assertThat(response.activeCalls()).containsExactly(
                new HomeActiveCallResponse(callAId, serverAId, startedA, 4),
                new HomeActiveCallResponse(callBId, serverBId, startedB, 0));
        verify(homeQueryRepository, never()).findCallingServerIds(any());
    }

    @Test
    void overviewSkipsParticipantCountQueryWhenNoActiveCalls() {
        UUID userId = UUID.randomUUID();
        when(homeQueryRepository.findRecentMessagesInMyServers(eq(userId), any())).thenReturn(List.of());
        when(homeQueryRepository.findPeersInMyServers(userId)).thenReturn(List.of());
        when(callSessionRepository.findActiveCallsInUserServers(userId)).thenReturn(List.of());

        HomeOverviewResponse response = service.overview(userId);

        assertThat(response.callingServerIds()).isEmpty();
        assertThat(response.activeCalls()).isEmpty();
        verify(callParticipationRepository, never()).countActiveParticipantsByCallSessionIds(any());
    }

    private static CallSession activeSession(UUID callId, UUID serverId, Instant startedAt) {
        Server server = new Server();
        server.setId(serverId);
        CallSession session = new CallSession();
        session.setId(callId);
        session.setServer(server);
        session.setStartedAt(startedAt);
        return session;
    }
}
