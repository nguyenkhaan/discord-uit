package com.cloudian.backend.modules.report.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;

public record AdminReportResponse(
        UUID id,
        ReportTargetType targetType,
        UUID targetId,
        String reason,
        String description,
        ReportStatus status,
        String resolution,
        UUID reporterUserId,
        String reporterName,
        String reporterAvatarUrl,
        long duplicateCount,
        ReportEvidenceSnapshot evidence,
        Instant createdAt,
        Instant resolvedAt) {
}
