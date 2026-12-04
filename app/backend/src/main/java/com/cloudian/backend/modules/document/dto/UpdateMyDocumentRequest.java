package com.cloudian.backend.modules.document.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMyDocumentRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 255) String description
) {
}
