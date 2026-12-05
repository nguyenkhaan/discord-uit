package com.cloudian.backend.modules.user.dto;

import java.util.List;

public record AdminAccountPageResponse(
        List<AdminAccountResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages) {
}
