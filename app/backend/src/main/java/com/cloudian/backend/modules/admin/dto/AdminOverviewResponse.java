package com.cloudian.backend.modules.admin.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.cloudian.backend.commons.enums.ReportTargetType;

public record AdminOverviewResponse(
        Counts counts,
        long newAccounts7Days,
        List<DailyRegistration> registrationsByDay7d,
        List<PendingReportSummary> latestPendingReports) {

    public record Counts(
            long totalAccounts,
            long totalServers,
            long totalDocuments,
            long pendingReports,
            long pendingDocuments,
            long pendingForumPosts) {
    }

    public record DailyRegistration(String date, long count) {
    }

    public record PendingReportSummary(
            UUID id,
            ReportTargetType targetType,
            UUID targetId,
            String reason,
            String reporterName,
            Instant createdAt) {
    }
}
