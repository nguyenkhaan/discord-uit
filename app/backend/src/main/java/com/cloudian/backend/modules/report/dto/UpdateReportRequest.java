package com.cloudian.backend.modules.report.dto;

import com.cloudian.backend.commons.enums.ReportStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateReportRequest(
        @NotNull ReportStatus status,
        @Size(max = 2000) String resolution) {
}
