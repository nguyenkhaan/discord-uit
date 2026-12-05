package com.cloudian.backend.modules.server;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.server.dto.AdminServerPageResponse;
import com.cloudian.backend.modules.server.dto.AdminServerResponse;
import com.cloudian.backend.modules.server.dto.AdminUpdateServerStatusRequest;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminServerService {

    private static final Logger LOGGER = LoggerFactory.getLogger(AdminServerService.class);
    private static final int MAX_PAGE_SIZE = 50;
    private static final Duration AUDIT_RETENTION = Duration.ofDays(365);

    private final ServerRepository serverRepository;
    private final ServerMembershipRepository membershipRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserAccountRepository userAccountRepository;
    private final StorageService storageService;
    private final UserProfileImageService userProfileImageService;

    @Transactional(readOnly = true)
    public AdminServerPageResponse listServers(
            String rawQuery,
            ServerStatus status,
            String sort,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        String query = rawQuery == null ? "" : rawQuery.trim();
        String normalizedSort = sort == null ? "NEWEST" : sort.trim().toUpperCase(Locale.ROOT);

        Page<Server> result;
        if ("MOST_MEMBERS".equals(normalizedSort)) {
            result = serverRepository.searchAdminServersOrderByMembers(
                    query, status, PageRequest.of(safePage, safeSize));
        } else {
            Sort order = "OLDEST".equals(normalizedSort)
                    ? Sort.by(Sort.Order.asc("createdAt"), Sort.Order.asc("id"))
                    : Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));
            result = serverRepository.searchAdminServers(
                    query, status, PageRequest.of(safePage, safeSize, order));
        }

        List<Server> servers = result.getContent();
        Map<UUID, Long> memberCounts = loadMemberCounts(servers);

        List<AdminServerResponse> items = servers.stream()
                .map(server -> toResponse(server, memberCounts.getOrDefault(server.getId(), 0L)))
                .toList();

        return new AdminServerPageResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages());
    }

    @Transactional
    public AdminServerResponse updateServerStatus(
            UUID adminUserId,
            UUID serverId,
            AdminUpdateServerStatusRequest request) {
        Server server = serverRepository.findByIdAndDeletedAtIsNullForUpdate(serverId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found."));

        Instant now = Instant.now();
        server.setStatus(request.status());
        Server saved = serverRepository.save(server);

        AuditLog audit = new AuditLog();
        audit.setActorAdmin(userAccountRepository.getReferenceById(adminUserId));
        audit.setAction("ADMIN_SERVER_STATUS_UPDATED");
        audit.setTargetType("SERVER");
        audit.setTargetId(serverId);
        audit.setPurpose(request.reason().trim());
        audit.setOccurredAt(now);
        audit.setRetainUntil(now.plus(AUDIT_RETENTION));
        auditLogRepository.save(audit);

        long memberCount = membershipRepository.countByServerIdAndLeftAtIsNull(serverId);
        return toResponse(saved, memberCount);
    }

    private Map<UUID, Long> loadMemberCounts(List<Server> servers) {
        if (servers.isEmpty()) {
            return Map.of();
        }
        List<UUID> ids = servers.stream().map(Server::getId).toList();
        return membershipRepository.countActiveByServerIds(ids).stream()
                .collect(Collectors.toMap(ServerMemberCount::serverId, ServerMemberCount::totalMember));
    }

    private AdminServerResponse toResponse(Server server, long memberCount) {
        UserAccount owner = server.getCreatedBy();
        return new AdminServerResponse(
                server.getId(),
                server.getName(),
                server.getDescription(),
                signServerImage(server.getGroupImageUrl()),
                owner == null ? null : owner.getId(),
                owner == null ? "Thành viên" : owner.getFullName(),
                owner == null ? null : signAvatar(owner.getAvatarUrl()),
                memberCount,
                server.getStatus(),
                server.getCreatedAt());
    }

    private String signServerImage(String objectKey) {
        if (storageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return storageService.presignedGetUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign server image URL for {}", objectKey, exception);
            return null;
        }
    }

    private String signAvatar(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign owner avatar URL for {}", objectKey, exception);
            return null;
        }
    }
}
