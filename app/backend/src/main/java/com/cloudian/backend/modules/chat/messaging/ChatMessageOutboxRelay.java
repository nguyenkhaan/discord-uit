package com.cloudian.backend.modules.chat.messaging;

import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;

import com.cloudian.backend.commons.enums.OutboxStatus;
import com.cloudian.backend.models.OutboxEvent;
import com.cloudian.backend.modules.chat.RealtimeGatewayClient;
import com.cloudian.backend.repositories.OutboxEventRepository;

import lombok.extern.slf4j.Slf4j;

/*
 * Đọc outbox CHAT_MESSAGE và chuyển sang gateway để broadcast sửa/xóa tin.
 * Xử lý theo thứ tự created_at; gateway lỗi tạm thời thì dừng lô để không gửi đảo thứ tự.
 */
@Component
@Slf4j
public class ChatMessageOutboxRelay {

    private static final String ENTITY_TYPE = "CHAT_MESSAGE";

    private final OutboxEventRepository outboxEventRepository;
    private final RealtimeGatewayClient gatewayClient;
    private final int maxAttempts;

    public ChatMessageOutboxRelay(
            OutboxEventRepository outboxEventRepository,
            RealtimeGatewayClient gatewayClient,
            @Value("${app.chat.outbox.max-attempts:10}") int maxAttempts) {
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("maxAttempts must be positive.");
        }
        this.outboxEventRepository = outboxEventRepository;
        this.gatewayClient = gatewayClient;
        this.maxAttempts = maxAttempts;
    }

    @Scheduled(fixedDelayString = "${app.chat.outbox.poll-delay-ms:1000}")
    @Transactional
    public void relayPending() {
        List<OutboxEvent> events = outboxEventRepository
                .findTop50ByEntityTypeAndStatusOrderByCreatedAtAsc(ENTITY_TYPE, OutboxStatus.PENDING);

        for (OutboxEvent event : events) {
            boolean continueBatch = relayOne(event);
            outboxEventRepository.save(event);
            if (!continueBatch) {
                break;
            }
        }
    }

    /** Trả về false khi gateway lỗi tạm thời, để dừng lô và thử lại ở lượt sau */
    private boolean relayOne(OutboxEvent event) {
        String path = pathFor(event.getEventType());
        if (path == null) {
            event.setStatus(OutboxStatus.DEAD_LETTER);
            log.error("Unsupported chat outbox event type. eventId={}", event.getId());
            return true;
        }

        try {
            gatewayClient.forwardChatMessageEvent(path, event.getPayload());
            event.setStatus(OutboxStatus.PUBLISHED);
            event.setPublishedAt(Instant.now());
            return true;
        } catch (HttpClientErrorException.BadRequest exception) {
            // Gateway từ chối payload: gửi lại cũng vô ích, bỏ qua để không chặn hàng đợi
            event.setAttemptCount(event.getAttemptCount() + 1);
            event.setStatus(OutboxStatus.DEAD_LETTER);
            log.error("Gateway rejected chat outbox event payload. eventId={}", event.getId());
            return true;
        } catch (RestClientException exception) {
            int attempt = event.getAttemptCount() + 1;
            event.setAttemptCount(attempt);
            if (attempt >= maxAttempts) {
                event.setStatus(OutboxStatus.DEAD_LETTER);
                log.warn("Chat outbox event dead-lettered. eventId={}, attempts={}", event.getId(), attempt);
                return true;
            }
            log.warn("Gateway unavailable for chat outbox event. eventId={}, attempt={}, error={}",
                    event.getId(), attempt, exception.getClass().getSimpleName());
            return false;
        }
    }

    private static String pathFor(String eventType) {
        return switch (eventType) {
            case ChatMessageEventWriter.MESSAGE_UPDATED -> "/internal/realtime/events/chat-message-updated";
            case ChatMessageEventWriter.MESSAGE_DELETED -> "/internal/realtime/events/chat-message-deleted";
            default -> null;
        };
    }
}