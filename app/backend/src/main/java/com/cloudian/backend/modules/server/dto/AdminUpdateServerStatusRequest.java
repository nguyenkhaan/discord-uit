package com.cloudian.backend.modules.server.dto;

import com.cloudian.backend.commons.enums.ServerStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminUpdateServerStatusRequest(
        @NotNull ServerStatus status,
        @NotBlank @Size(max = 500) String reason) {
}
