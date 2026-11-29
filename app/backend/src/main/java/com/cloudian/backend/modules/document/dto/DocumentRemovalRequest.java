package com.cloudian.backend.modules.document.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DocumentRemovalRequest(
        @NotBlank @Size(max = 2000) String reason) {
}
