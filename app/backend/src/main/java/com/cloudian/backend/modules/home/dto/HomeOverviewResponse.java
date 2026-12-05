package com.cloudian.backend.modules.home.dto;

import java.util.List;
import java.util.UUID;

/** Dữ liệu trang chủ chưa có API riêng: server đang gọi, hoạt động gần đây và thành viên online */
public record HomeOverviewResponse(
        List<UUID> callingServerIds,
        List<HomeActivityResponse> recentActivities,
        List<HomeOnlinePersonResponse> onlinePeople) {

    public HomeOverviewResponse(
            List<UUID> callingServerIds,
            List<HomeActivityResponse> recentActivities) {
        this(callingServerIds, recentActivities, List.of());
    }
}
