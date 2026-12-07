package com.cloudian.backend.modules.report.dto;

import java.util.UUID;

import com.cloudian.backend.commons.enums.ReportTargetType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReportRequest(
        @NotNull ReportTargetType targetType,
        @NotNull UUID targetId,
        @NotBlank @Size(max = 255) String reason,
        @Size(max = 2000) String description) {
}
