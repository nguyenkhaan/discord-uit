package com.cloudian.backend.modules.document.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Admin edit of a submission: taxonomy (both lists, or neither) and/or a status change with its reason.
 */
public record DocumentAdminUpdateRequest(
        @Size(max = 100) List<@NotBlank @Size(max = 255) String> collectionSlugs,
        @Size(max = 100) List<@NotBlank @Size(max = 255) String> tagSlugs,
        DocumentAdminStatus status,
        @Size(max = 2000) String reason) {
}
