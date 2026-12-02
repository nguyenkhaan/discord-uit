package com.cloudian.backend.modules.document;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.cloudian.backend.modules.document.messaging.ClassificationCompletedEvent;

import tools.jackson.databind.json.JsonMapper;

class ClassificationCompletedEventMappingTests {

    @Test
    void ignoresExtractedTextSentByOlderWorkers() {
        String payload = """
                {"schemaVersion":"v1","eventId":"00000000-0000-0000-0000-000000000011",
                 "classificationRunId":"run-1","documentId":"00000000-0000-0000-0000-000000000002",
                 "submissionId":"00000000-0000-0000-0000-000000000003",
                 "mediaId":"00000000-0000-0000-0000-000000000004","modelId":"test/model",
                 "ocrText":"Legacy extracted text","ocrNeeded":true,
                 "collectionSuggestions":[{"slug":"research","confidence":0.91}],
                 "tagSuggestions":[],"attempt":2,"occurredAt":"2026-11-29T00:00:00Z"}
                """;

        ClassificationCompletedEvent event = JsonMapper.builder().build()
                .readValue(payload, ClassificationCompletedEvent.class);

        assertThat(event.classificationRunId()).isEqualTo("run-1");
        assertThat(event.ocrNeeded()).isTrue();
        assertThat(event.collectionSuggestions()).hasSize(1);
        assertThat(event.attempt()).isEqualTo(2);
    }
}
