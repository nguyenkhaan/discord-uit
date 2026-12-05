package com.cloudian.backend.modules.realtime;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.cloudian.backend.services.RedisService;

/**
 * Reads user online presence flags written by realtime-gateway to Upstash Redis
 * under key {@code presence:user:{userId}}.
 */
@Service
public class PresenceService {

    public static final String KEY_PREFIX = "presence:user:";

    private static final Logger LOGGER = LoggerFactory.getLogger(PresenceService.class);

    private final RedisService redisService;

    public PresenceService(RedisService redisService) {
        this.redisService = redisService;
    }

    public static String keyOf(UUID userId) {
        return KEY_PREFIX + userId;
    }

    public Set<UUID> findOnlineUserIds(Collection<UUID> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Set.of();
        }
        List<UUID> uniqueIds = userIds.stream()
                .filter(id -> id != null)
                .distinct()
                .toList();
        if (uniqueIds.isEmpty()) {
            return Set.of();
        }

        List<String> keys = uniqueIds.stream()
                .map(PresenceService::keyOf)
                .toList();

        Map<String, Optional<String>> results;
        try {
            results = redisService.mget(keys);
        } catch (RuntimeException exception) {
            LOGGER.warn("Could not read online presence from Upstash Redis", exception);
            return Set.of();
        }

        Set<UUID> online = new LinkedHashSet<>();
        for (int i = 0; i < uniqueIds.size(); i++) {
            Optional<String> value = results.getOrDefault(keys.get(i), Optional.empty());
            if (value.isPresent()) {
                online.add(uniqueIds.get(i));
            }
        }
        return online;
    }
}
