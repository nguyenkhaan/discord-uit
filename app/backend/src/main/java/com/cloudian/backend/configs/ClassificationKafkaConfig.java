package com.cloudian.backend.configs;

import java.util.Map;

import org.apache.kafka.clients.producer.ProducerConfig;
import org.springframework.boot.kafka.autoconfigure.DefaultKafkaProducerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
public class ClassificationKafkaConfig {

    public static final String REQUESTED_TOPIC = "document.classification.requested.v1";
    public static final String COMPLETED_TOPIC = "document.classification.completed.v1";
    public static final String FAILED_TOPIC = "document.classification.failed.v1";
    public static final String DEAD_LETTER_TOPIC = "document.classification.dlq.v1";

    /**
     * The outbox job waits for every send on the single scheduler thread; Kafka's defaults let one
     * send block for minutes when the broker is down. delivery.timeout must cover request.timeout + linger.
     */
    @Bean
    DefaultKafkaProducerFactoryCustomizer boundedProducerTimeouts() {
        return factory -> factory.updateConfigs(Map.of(
                ProducerConfig.MAX_BLOCK_MS_CONFIG, 5_000,
                ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, 10_000,
                ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, 15_000));
    }
}
