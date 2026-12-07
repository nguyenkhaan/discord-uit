package com.cloudian.backend.modules.report.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;

public record ReportCreatedResponse(
        UUID id,
        ReportTargetType targetType,
        UUID targetId,
        ReportStatus status,
        Instant createdAt) {
}
