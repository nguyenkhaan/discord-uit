package com.cloudian.backend.modules.user;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.user.dto.AdminAccountPageResponse;
import com.cloudian.backend.modules.user.dto.AdminAccountResponse;
import com.cloudian.backend.modules.user.dto.UpdateAccountStatusRequest;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.RefreshSessionRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminAccountService {

    private static final Logger LOGGER = LoggerFactory.getLogger(AdminAccountService.class);
    private static final int MAX_PAGE_SIZE = 50;
    private static final Duration AUDIT_RETENTION = Duration.ofDays(365);

    private final UserAccountRepository userAccountRepository;
    private final ForumPostRepository forumPostRepository;
    private final DocumentRepository documentRepository;
    private final RefreshSessionRepository refreshSessionRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserProfileImageService userProfileImageService;

    @Transactional(readOnly = true)
    public AdminAccountPageResponse listAccounts(
            String rawQuery,
            SystemRole role,
            AccountType accountType,
            AccountStatus status,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        String query = rawQuery == null ? "" : rawQuery.trim();

        Page<UserAccount> result = userAccountRepository.searchAdminAccounts(
                query, role, accountType, status, PageRequest.of(safePage, safeSize));
        List<UserAccount> users = result.getContent();

        Map<UUID, Long> postCounts = loadPostCounts(users);
        Map<UUID, Long> documentCounts = loadDocumentCounts(users);

        List<AdminAccountResponse> items = users.stream()
                .map(user -> toResponse(
                        user,
                        postCounts.getOrDefault(user.getId(), 0L),
                        documentCounts.getOrDefault(user.getId(), 0L)))
                .toList();

        return new AdminAccountPageResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages());
    }

    @Transactional
    public AdminAccountResponse updateAccountStatus(
            UUID adminUserId,
            UUID targetUserId,
            UpdateAccountStatusRequest request) {
        AccountStatus targetStatus = request.status();
        if (targetStatus != AccountStatus.ACTIVE && targetStatus != AccountStatus.BANNED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only ACTIVE or BANNED status is supported.");
        }
        if (adminUserId.equals(targetUserId) && targetStatus == AccountStatus.BANNED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot ban your own account.");
        }

        UserAccount target = userAccountRepository.findById(targetUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));

        if (targetStatus == AccountStatus.BANNED
                && target.getSystemRole() == SystemRole.ADMIN
                && target.getAccountStatus() == AccountStatus.ACTIVE) {
            long activeAdmins = userAccountRepository.countBySystemRoleAndAccountStatus(
                    SystemRole.ADMIN, AccountStatus.ACTIVE);
            if (activeAdmins <= 1) {
                throw new ApiException(HttpStatus.CONFLICT, "Cannot ban the last active administrator.");
            }
        }

        Instant now = Instant.now();
        target.setAccountStatus(targetStatus);
        UserAccount saved = userAccountRepository.save(target);

        if (targetStatus == AccountStatus.BANNED) {
            refreshSessionRepository.revokeAllActiveByUserId(targetUserId, now);
        }

        AuditLog audit = new AuditLog();
        audit.setActorAdmin(userAccountRepository.getReferenceById(adminUserId));
        audit.setAction(targetStatus == AccountStatus.BANNED ? "ACCOUNT_BANNED" : "ACCOUNT_UNBANNED");
        audit.setTargetType("USER_ACCOUNT");
        audit.setTargetId(targetUserId);
        audit.setPurpose(request.reason().trim());
        audit.setOccurredAt(now);
        audit.setRetainUntil(now.plus(AUDIT_RETENTION));
        auditLogRepository.save(audit);

        Map<UUID, Long> postCounts = loadPostCounts(List.of(saved));
        Map<UUID, Long> documentCounts = loadDocumentCounts(List.of(saved));
        return toResponse(
                saved,
                postCounts.getOrDefault(saved.getId(), 0L),
                documentCounts.getOrDefault(saved.getId(), 0L));
    }

    private Map<UUID, Long> loadPostCounts(List<UserAccount> users) {
        if (users.isEmpty()) {
            return Map.of();
        }
        List<UUID> ids = users.stream().map(UserAccount::getId).toList();
        Map<UUID, Long> map = new HashMap<>();
        for (ForumPostRepository.AuthorPostCount row : forumPostRepository.countPostsByAuthorIds(ids)) {
            map.put(row.getUserId(), row.getPostCount());
        }
        return map;
    }

    private Map<UUID, Long> loadDocumentCounts(List<UserAccount> users) {
        if (users.isEmpty()) {
            return Map.of();
        }
        List<UUID> ids = users.stream().map(UserAccount::getId).toList();
        Map<UUID, Long> map = new HashMap<>();
        for (DocumentRepository.UploaderDocumentCount row : documentRepository.countDocumentsByUploaderIds(ids)) {
            map.put(row.getUserId(), row.getDocumentCount());
        }
        return map;
    }

    private AdminAccountResponse toResponse(UserAccount user, long postCount, long documentCount) {
        return new AdminAccountResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                resolveAvatarUrl(user.getAvatarUrl()),
                user.getSystemRole(),
                user.getAccountType(),
                user.getAccountStatus(),
                postCount,
                documentCount,
                user.getCreatedAt());
    }

    private String resolveAvatarUrl(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign account avatar URL for {}", objectKey, exception);
            return null;
        }
    }
}
