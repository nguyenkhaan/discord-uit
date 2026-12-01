package com.cloudian.backend.modules.home.dto;

import java.util.List;
import java.util.UUID;

/** Dữ liệu trang chủ chưa có API riêng: server đang gọi và hoạt động gần đây */
public record HomeOverviewResponse(
        List<UUID> callingServerIds,
        List<HomeActivityResponse> recentActivities) {
}
