package com.cloudian.backend.modules.notification.dto;

import java.util.Locale;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record NotificationListRequest(
        @Min(0) Integer page,
        @Min(1) @Max(MAX_PAGE_SIZE) Integer size,
        String tab
) {
    public static final int DEFAULT_PAGE = 0;
    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 100;
    public static final String DEFAULT_TAB = "all";

    public NotificationListRequest {
        page = page == null ? DEFAULT_PAGE : page;
        size = size == null ? DEFAULT_PAGE_SIZE : size;
        tab = (tab == null || tab.isBlank()) ? DEFAULT_TAB : tab.trim().toLowerCase(Locale.ROOT);
    }

    public NotificationListRequest(Integer page, Integer size) {
        this(page, size, DEFAULT_TAB);
    }
}
