package com.cloudian.backend.modules.home.dto;

import java.util.UUID;

/** Thành viên chung server đang trực tuyến để hiển thị ở hàng đầu Trang chủ (U01). */
public record HomeOnlinePersonResponse(
        UUID userId,
        String fullName,
        String avatarUrl,
        boolean online) {
}
