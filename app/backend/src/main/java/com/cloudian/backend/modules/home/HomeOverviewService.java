package com.cloudian.backend.modules.home;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.CallSession;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.home.dto.HomeActiveCallResponse;
import com.cloudian.backend.modules.home.dto.HomeActivityKind;
import com.cloudian.backend.modules.home.dto.HomeActivityResponse;
import com.cloudian.backend.modules.home.dto.HomeOnlinePersonResponse;
import com.cloudian.backend.modules.home.dto.HomeOverviewResponse;
import com.cloudian.backend.modules.realtime.PresenceService;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.CallParticipationRepository;
import com.cloudian.backend.repositories.CallSessionRepository;
import com.cloudian.backend.repositories.HomeQueryRepository;

/** Tổng hợp dữ liệu cho trang chủ */
@Service
public class HomeOverviewService {

    private static final Logger LOGGER = LoggerFactory.getLogger(HomeOverviewService.class);

    static final int MAX_ACTIVITIES = 8;
    static final int MAX_ONLINE_PEOPLE = 10;
    static final int MAX_PREVIEW_LENGTH = 120;
    private static final String DEFAULT_ACTOR_NAME = "Thành viên";

    private final HomeQueryRepository homeQueryRepository;
    private final PresenceService presenceService;
    private final UserProfileImageService userProfileImageService;
    private final CallSessionRepository callSessionRepository;
    private final CallParticipationRepository callParticipationRepository;

    public HomeOverviewService(HomeQueryRepository homeQueryRepository) {
        this(homeQueryRepository, null, null, null, null);
    }

    public HomeOverviewService(
            HomeQueryRepository homeQueryRepository,
            PresenceService presenceService,
            UserProfileImageService userProfileImageService) {
        this(homeQueryRepository, presenceService, userProfileImageService, null, null);
    }

    @Autowired
    public HomeOverviewService(
            HomeQueryRepository homeQueryRepository,
            PresenceService presenceService,
            UserProfileImageService userProfileImageService,
            CallSessionRepository callSessionRepository,
            CallParticipationRepository callParticipationRepository) {
        this.homeQueryRepository = homeQueryRepository;
        this.presenceService = presenceService;
        this.userProfileImageService = userProfileImageService;
        this.callSessionRepository = callSessionRepository;
        this.callParticipationRepository = callParticipationRepository;
    }

    @Transactional(readOnly = true)
    public HomeOverviewResponse overview(UUID userId) {
        List<HomeActivityResponse> activities = homeQueryRepository
                .findRecentMessagesInMyServers(userId, PageRequest.of(0, MAX_ACTIVITIES))
                .stream()
                .map(HomeOverviewService::toActivity)
                .toList();
        List<HomeOnlinePersonResponse> onlinePeople = findOnlinePeers(userId);
        List<HomeActiveCallResponse> activeCalls = findActiveCalls(userId);
        List<UUID> callingServerIds = callSessionRepository != null
                ? activeCalls.stream().map(HomeActiveCallResponse::serverId).distinct().toList()
                : homeQueryRepository.findCallingServerIds(userId);
        return new HomeOverviewResponse(
                callingServerIds,
                activities,
                onlinePeople,
                activeCalls);
    }

    private List<HomeActiveCallResponse> findActiveCalls(UUID userId) {
        if (callSessionRepository == null) {
            return List.of();
        }
        List<CallSession> sessions = callSessionRepository.findActiveCallsInUserServers(userId);
        if (sessions.isEmpty()) {
            return List.of();
        }
        Map<UUID, Integer> participantCounts = new HashMap<>();
        if (callParticipationRepository != null) {
            List<UUID> sessionIds = sessions.stream().map(CallSession::getId).toList();
            for (CallParticipationRepository.CallParticipantCount row : callParticipationRepository
                    .countActiveParticipantsByCallSessionIds(sessionIds)) {
                participantCounts.put(row.getCallSessionId(), Math.toIntExact(row.getParticipantCount()));
            }
        }
        return sessions.stream()
                .map(session -> new HomeActiveCallResponse(
                        session.getId(),
                        session.getServer().getId(),
                        session.getStartedAt(),
                        participantCounts.getOrDefault(session.getId(), 0)))
                .toList();
    }

    private List<HomeOnlinePersonResponse> findOnlinePeers(UUID userId) {
        if (presenceService == null) {
            return List.of();
        }
        List<UserAccount> peers = homeQueryRepository.findPeersInMyServers(userId);
        if (peers.isEmpty()) {
            return List.of();
        }
        Set<UUID> onlineIds = presenceService.findOnlineUserIds(
                peers.stream().map(UserAccount::getId).toList());
        if (onlineIds.isEmpty()) {
            return List.of();
        }
        return peers.stream()
                .filter(peer -> onlineIds.contains(peer.getId()))
                .limit(MAX_ONLINE_PEOPLE)
                .map(peer -> new HomeOnlinePersonResponse(
                        peer.getId(),
                        peer.getFullName() == null || peer.getFullName().isBlank()
                                ? DEFAULT_ACTOR_NAME
                                : peer.getFullName(),
                        resolveAvatarUrl(peer.getAvatarUrl()),
                        true))
                .toList();
    }

    private String resolveAvatarUrl(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign avatar URL for {}", objectKey, exception);
            return null;
        }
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
