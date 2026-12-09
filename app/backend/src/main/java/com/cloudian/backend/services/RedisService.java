package com.cloudian.backend.services;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class RedisService {

    /**
     * INCR and EXPIRE run as one atomic script: as two calls, a failed EXPIRE left a counter
     * without TTL and locked its IP or user out for good. TTL == -1 also heals such keys.
     */
    static final String INCREMENT_WITH_TTL_SCRIPT = "local count = redis.call('INCR', KEYS[1]) "
            + "if redis.call('TTL', KEYS[1]) == -1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end "
            + "return count";

    private final RestClient restClient;

    public RedisService(@Qualifier("upstashRestClient") RestClient restClient) {
        this.restClient = restClient;
    }

    public void set(String key, String value, Duration ttl) {
        Objects.requireNonNull(key, "key must not be null");
        Objects.requireNonNull(value, "value must not be null");
        Objects.requireNonNull(ttl, "ttl must not be null");

        long ttlSeconds = ttl.toSeconds();
        if (ttlSeconds < 1) {
            throw new IllegalArgumentException("ttl must be at least one second");
        }

        execute(List.of("SET", key, value, "EX", ttlSeconds));
    }

    // avoid too many request be sent at the same time.
    // Get and Set at the same time for the first request to redis
    public boolean setIfAbsent(String key, String value, Duration ttl) {
        Objects.requireNonNull(key, "key must not be null");
        Objects.requireNonNull(value, "value must not be null");
        Objects.requireNonNull(ttl, "ttl must not be null");

        long ttlSeconds = ttl.toSeconds();
        if (ttlSeconds < 1) {
            throw new IllegalArgumentException("ttl must be at least one second");
        }

        // Upstash answers "OK" when the key was set, null when NX blocked it.
        Object result = execute(List.of("SET", key, value, "NX", "EX", ttlSeconds));
        return "OK".equals(result);
    }

    public Optional<String> get(String key) {
        Objects.requireNonNull(key, "key must not be null");
        return stringResult(execute(List.of("GET", key)));
    }

    public Map<String, Optional<String>> mget(List<String> keys) {
        Objects.requireNonNull(keys, "keys must not be null");
        if (keys.isEmpty()) {
            return Map.of();
        }
        List<Object> command = new ArrayList<>(keys.size() + 1);
        command.add("MGET");
        command.addAll(keys);

        Object result = execute(command);
        Map<String, Optional<String>> values = new LinkedHashMap<>();
        if (result instanceof List<?> items) {
            for (int i = 0; i < keys.size(); i++) {
                Object item = i < items.size() ? items.get(i) : null;
                values.put(keys.get(i), stringResult(item));
            }
            return values;
        }
        for (String key : keys) {
            values.put(key, Optional.empty());
        }
        return values;
    }

    public Optional<String> getAndDelete(String key) {
        Objects.requireNonNull(key, "key must not be null");
        return stringResult(execute(List.of("GETDEL", key)));
    }

    public void delete(String key) {
        Objects.requireNonNull(key, "key must not be null");
        execute(List.of("DEL", key));
    }

    public long increment(String key, Duration ttl) {
        Objects.requireNonNull(key, "key must not be null");
        Objects.requireNonNull(ttl, "ttl must not be null");

        long ttlSeconds = ttl.toSeconds();
        if (ttlSeconds < 1) {
            throw new IllegalArgumentException("ttl must be at least one second");
        }

        Object result = execute(List.of("EVAL", INCREMENT_WITH_TTL_SCRIPT, 1, key, ttlSeconds));
        return result instanceof Number number ? number.longValue() : Long.parseLong(result.toString());
    }

    private Object execute(List<?> command) {
        UpstashResponse response = restClient.post()
                .body(command)
                .retrieve()
                .body(UpstashResponse.class);

        if (response == null) {
            throw new IllegalStateException("Upstash Redis returned an empty response");
        }
        if (response.error() != null) {
            throw new IllegalStateException("Upstash Redis command failed");
        }
        return response.result();
    }

    private Optional<String> stringResult(Object result) {
        if (result == null) {
            return Optional.empty();
        }
        return Optional.of(result.toString());
    }

    private record UpstashResponse(Object result, String error) {
    }
}
