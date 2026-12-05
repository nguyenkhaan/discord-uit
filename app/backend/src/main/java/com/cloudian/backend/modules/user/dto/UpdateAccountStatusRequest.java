package com.cloudian.backend.modules.user.dto;

import com.cloudian.backend.commons.enums.AccountStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateAccountStatusRequest(
        @NotNull AccountStatus status,
        @NotBlank @Size(max = 500) String reason) {
}
