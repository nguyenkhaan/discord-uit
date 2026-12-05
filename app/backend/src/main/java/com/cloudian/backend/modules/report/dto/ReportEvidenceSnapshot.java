package com.cloudian.backend.modules.report.dto;

import java.util.UUID;

public record ReportEvidenceSnapshot(
        String title,
        String excerpt,
        String authorDisplayName,
        boolean anonymous,
        UUID authorUserId) {
}
