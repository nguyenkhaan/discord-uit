package com.cloudian.backend.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class RedisServiceTest {

    private MockRestServiceServer server;
    private RedisService redisService;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("https://upstash.example");
        server = MockRestServiceServer.bindTo(builder).build();
        redisService = new RedisService(builder.build());
    }

    @Test
    void mgetReturnsEmptyMapWithoutCallingUpstashWhenKeysEmpty() {
        assertThat(redisService.mget(List.of())).isEmpty();
        server.verify();
    }

    @Test
    void mgetMapsPresentAndMissingValuesInOrder() {
        server.expect(requestTo("https://upstash.example"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("[\"MGET\",\"presence:user:1\",\"presence:user:2\"]"))
                .andRespond(withSuccess("{\"result\":[\"1\",null]}", MediaType.APPLICATION_JSON));

        Map<String, Optional<String>> result = redisService.mget(
                List.of("presence:user:1", "presence:user:2"));

        assertThat(result).containsEntry("presence:user:1", Optional.of("1"));
        assertThat(result).containsEntry("presence:user:2", Optional.empty());
        server.verify();
    }

    @Test
    void incrementRunsIncrAndExpireAtomicallyInOneScript() {
        server.expect(requestTo("https://upstash.example"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json(
                        "[\"EVAL\",\"" + RedisService.INCREMENT_WITH_TTL_SCRIPT + "\",1,\"rate:ip:1\",60]"))
                .andRespond(withSuccess("{\"result\":3}", MediaType.APPLICATION_JSON));

        assertThat(redisService.increment("rate:ip:1", Duration.ofMinutes(1))).isEqualTo(3);
        server.verify();
    }
}
