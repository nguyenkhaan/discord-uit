package com.cloudian.backend.modules.document.dto;

import java.time.Instant;

public record PublicDocumentDownloadResponse(String downloadUrl, Instant expiresAt) {
}
