package com.cloudian.backend.modules.server.dto;

import java.util.List;

public record AdminServerPageResponse(
        List<AdminServerResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages) {
}
