package com.cloudian.backend.modules.home.dto;

import java.util.List;
import java.util.UUID;

/** Dữ liệu trang chủ chưa có API riêng: server đang gọi, hoạt động gần đây, thành viên online và chi tiết cuộc gọi */
public record HomeOverviewResponse(
        List<UUID> callingServerIds,
        List<HomeActivityResponse> recentActivities,
        List<HomeOnlinePersonResponse> onlinePeople,
        List<HomeActiveCallResponse> activeCalls) {

    public HomeOverviewResponse(
            List<UUID> callingServerIds,
            List<HomeActivityResponse> recentActivities) {
        this(callingServerIds, recentActivities, List.of(), List.of());
    }

    public HomeOverviewResponse(
            List<UUID> callingServerIds,
            List<HomeActivityResponse> recentActivities,
            List<HomeOnlinePersonResponse> onlinePeople) {
        this(callingServerIds, recentActivities, onlinePeople, List.of());
    }
}
