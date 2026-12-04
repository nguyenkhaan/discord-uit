package com.cloudian.backend.modules.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ConfirmPasswordChangeOtpRequest(
        @NotBlank
        @Pattern(regexp = "^\\d{6}$", message = "must contain exactly six digits")
        String otp
) {
}
