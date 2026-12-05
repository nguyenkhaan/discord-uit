package com.cloudian.backend.modules.user.dto;

import java.time.Instant;
import java.util.UUID;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;

public record AdminAccountResponse(
        UUID id,
        String fullName,
        String email,
        String avatarUrl,
        SystemRole systemRole,
        AccountType accountType,
        AccountStatus accountStatus,
        long postCount,
        long documentCount,
        Instant createdAt) {
}
