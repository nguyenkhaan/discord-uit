package com.cloudian.backend.modules.realtime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.cloudian.backend.services.RedisService;

class PresenceServiceTest {

    private RedisService redisService;
    private PresenceService presenceService;

    @BeforeEach
    void setUp() {
        redisService = mock(RedisService.class);
        presenceService = new PresenceService(redisService);
    }

    @Test
    void returnsEmptySetWithoutQueryingRedisWhenInputIsEmpty() {
        assertThat(presenceService.findOnlineUserIds(List.of())).isEmpty();
        verify(redisService, never()).mget(anyList());
    }

    @Test
    void deduplicatesUserIdsAndReturnsOnlyOnlineOnes() {
        UUID u1 = UUID.randomUUID();
        UUID u2 = UUID.randomUUID();
        when(redisService.mget(List.of(PresenceService.keyOf(u1), PresenceService.keyOf(u2))))
                .thenReturn(Map.of(
                        PresenceService.keyOf(u1), Optional.of("1"),
                        PresenceService.keyOf(u2), Optional.empty()));

        Set<UUID> online = presenceService.findOnlineUserIds(List.of(u1, u2, u1));

        assertThat(online).containsExactly(u1);
    }

    @Test
    void fallsBackToEmptySetWhenRedisThrows() {
        UUID u1 = UUID.randomUUID();
        when(redisService.mget(anyList())).thenThrow(new IllegalStateException("Upstash unreachable"));

        assertThat(presenceService.findOnlineUserIds(List.of(u1))).isEmpty();
    }
}
