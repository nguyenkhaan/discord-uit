package com.cloudian.backend.modules.home.dto;

import java.time.Instant;
import java.util.UUID;

/** Tóm tắt cuộc gọi đang diễn ra trong server của người dùng (lấy từ Postgres) */
public record HomeActiveCallResponse(
        UUID callSessionId,
        UUID serverId,
        Instant startedAt,
        int participantCount) {
}
