package com.cloudian.backend.modules.report.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RemoveReportedContentRequest(
        @NotBlank @Size(max = 2000) String reason) {
}
