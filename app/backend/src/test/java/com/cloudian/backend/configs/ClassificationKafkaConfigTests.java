package com.cloudian.backend.configs;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;

import org.apache.kafka.clients.producer.ProducerConfig;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;

class ClassificationKafkaConfigTests {

    @Test
    void boundsHowLongAProducerSendCanBlock() {
        DefaultKafkaProducerFactory<String, String> factory = new DefaultKafkaProducerFactory<>(new HashMap<>());

        new ClassificationKafkaConfig().boundedProducerTimeouts().customize(factory);

        assertThat(factory.getConfigurationProperties())
                .containsEntry(ProducerConfig.MAX_BLOCK_MS_CONFIG, 5_000)
                .containsEntry(ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, 10_000)
                .containsEntry(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, 15_000);
    }
}
