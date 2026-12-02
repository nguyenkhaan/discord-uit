package com.cloudian.backend.modules.forum.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Yêu cầu xem danh tính; mục đích bắt buộc để ghi nhật ký kiểm toán */
public record ForumIdentityRevealRequest(
        @NotNull ForumIdentityTargetType targetType,
        @NotNull UUID targetId,
        @NotNull @Size(max = 500) String purpose) {
}
