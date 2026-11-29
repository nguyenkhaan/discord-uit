package com.cloudian.backend.modules.document.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DocumentStatusUpdateRequest(
        @NotNull DocumentAdminStatus status,
        @NotBlank @Size(max = 2000) String reason) {
}
