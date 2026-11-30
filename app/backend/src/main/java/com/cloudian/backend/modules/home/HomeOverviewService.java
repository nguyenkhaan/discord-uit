package com.cloudian.backend.modules.home;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.modules.home.dto.HomeActivityKind;
import com.cloudian.backend.modules.home.dto.HomeActivityResponse;
import com.cloudian.backend.modules.home.dto.HomeOverviewResponse;
import com.cloudian.backend.repositories.HomeQueryRepository;

import lombok.RequiredArgsConstructor;

/** Tổng hợp dữ liệu cho trang chủ */
@Service
@RequiredArgsConstructor
public class HomeOverviewService {

    static final int MAX_ACTIVITIES = 8;
    static final int MAX_PREVIEW_LENGTH = 120;
    private static final String DEFAULT_ACTOR_NAME = "Thành viên";

    private final HomeQueryRepository homeQueryRepository;

    @Transactional(readOnly = true)
    public HomeOverviewResponse overview(UUID userId) {
        List<HomeActivityResponse> activities = homeQueryRepository
                .findRecentMessagesInMyServers(userId, PageRequest.of(0, MAX_ACTIVITIES))
                .stream()
                .map(HomeOverviewService::toActivity)
                .toList();
        return new HomeOverviewResponse(homeQueryRepository.findCallingServerIds(userId), activities);
    }

    static HomeActivityResponse toActivity(ChatMessage message) {
        String actorName = message.getSender().getFullName();
        return new HomeActivityResponse(
                message.getId(),
                message.getServer().getId(),
                message.getServer().getName(),
                actorName == null || actorName.isBlank() ? DEFAULT_ACTOR_NAME : actorName,
                kindOf(message),
                shorten(message.getContentText()),
                message.getCreatedAt());
    }

    /** Tin chia sẻ theo loại nội dung; không chữ, không link thì là tin chỉ có ảnh */
    static HomeActivityKind kindOf(ChatMessage message) {
        if (message.getLinkedContentType() == MessageLinkType.FORUM_POST) {
            return HomeActivityKind.SHARED_POST;
        }
        if (message.getLinkedContentType() == MessageLinkType.DOCUMENT) {
            return HomeActivityKind.SHARED_DOCUMENT;
        }
        String text = message.getContentText();
        return text == null || text.isBlank() ? HomeActivityKind.IMAGE : HomeActivityKind.TEXT;
    }

    /** Gộp khoảng trắng, cắt còn tối đa MAX_PREVIEW_LENGTH ký tự */
    static String shorten(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        String value = text.strip().replaceAll("\\s+", " ");
        return value.length() <= MAX_PREVIEW_LENGTH
                ? value
                : value.substring(0, MAX_PREVIEW_LENGTH - 1) + "…";
    }
}
