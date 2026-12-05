package com.cloudian.backend.modules.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.exceptions.ApiException;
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

@ExtendWith(MockitoExtension.class)
class AdminAccountServiceTest {

    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private ForumPostRepository forumPostRepository;
    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private RefreshSessionRepository refreshSessionRepository;
    @Mock
    private AuditLogRepository auditLogRepository;
    @Mock
    private UserProfileImageService userProfileImageService;

    private AdminAccountService service;

    @BeforeEach
    void setUp() {
        service = new AdminAccountService(
                userAccountRepository,
                forumPostRepository,
                documentRepository,
                refreshSessionRepository,
                auditLogRepository,
                userProfileImageService);
    }

    @Test
    void listAccountsReturnsBatchPostAndDocumentCounts() {
        UUID u1Id = UUID.randomUUID();
        UUID u2Id = UUID.randomUUID();
        UserAccount u1 = account(u1Id, "Nguyễn An", "an@gm.uit.edu.vn", SystemRole.USER, AccountType.UIT, AccountStatus.ACTIVE);
        u1.setAvatarUrl("user-avatars/an.png");
        UserAccount u2 = account(u2Id, "Trần Bình", "binh@gmail.com", SystemRole.ADMIN, AccountType.PERSONAL, AccountStatus.ACTIVE);

        ForumPostRepository.AuthorPostCount postCount = mock(ForumPostRepository.AuthorPostCount.class);
        when(postCount.getUserId()).thenReturn(u1Id);
        when(postCount.getPostCount()).thenReturn(7L);

        DocumentRepository.UploaderDocumentCount docCount = mock(DocumentRepository.UploaderDocumentCount.class);
        when(docCount.getUserId()).thenReturn(u1Id);
        when(docCount.getDocumentCount()).thenReturn(3L);

        when(userAccountRepository.searchAdminAccounts(eq(""), eq(null), eq(null), eq(null), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(u1, u2), PageRequest.of(0, 20), 2));
        when(forumPostRepository.countPostsByAuthorIds(List.of(u1Id, u2Id))).thenReturn(List.of(postCount));
        when(documentRepository.countDocumentsByUploaderIds(List.of(u1Id, u2Id))).thenReturn(List.of(docCount));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/an.png")).thenReturn("https://cdn.example/an.png");

        AdminAccountPageResponse page = service.listAccounts("", null, null, null, 0, 20);

        assertThat(page.totalElements()).isEqualTo(2);
        assertThat(page.items().get(0).postCount()).isEqualTo(7L);
        assertThat(page.items().get(0).documentCount()).isEqualTo(3L);
        assertThat(page.items().get(0).avatarUrl()).isEqualTo("https://cdn.example/an.png");
        assertThat(page.items().get(1).postCount()).isZero();
        assertThat(page.items().get(1).documentCount()).isZero();
    }

    @Test
    void updateAccountStatusRejectsSelfBanWith400() {
        UUID adminId = UUID.randomUUID();

        assertThatThrownBy(() -> service.updateAccountStatus(
                adminId, adminId, new UpdateAccountStatusRequest(AccountStatus.BANNED, "test")))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getStatus())
                .isEqualTo(HttpStatus.BAD_REQUEST);

        verify(refreshSessionRepository, never()).revokeAllActiveByUserId(any(), any());
    }

    @Test
    void updateAccountStatusRejectsBanningLastActiveAdminWith409() {
        UUID adminId = UUID.randomUUID();
        UUID targetAdminId = UUID.randomUUID();
        UserAccount targetAdmin = account(
                targetAdminId, "Last Admin", "admin@uit.edu.vn", SystemRole.ADMIN, AccountType.UIT, AccountStatus.ACTIVE);

        when(userAccountRepository.findById(targetAdminId)).thenReturn(Optional.of(targetAdmin));
        when(userAccountRepository.countBySystemRoleAndAccountStatus(SystemRole.ADMIN, AccountStatus.ACTIVE))
                .thenReturn(1L);

        assertThatThrownBy(() -> service.updateAccountStatus(
                adminId, targetAdminId, new UpdateAccountStatusRequest(AccountStatus.BANNED, "violation")))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);

        verify(refreshSessionRepository, never()).revokeAllActiveByUserId(any(), any());
    }

    @Test
    void updateAccountStatusBansUserRevokesSessionsAndLogsAudit() {
        UUID adminId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UserAccount admin = account(adminId, "Admin", "admin@uit.edu.vn", SystemRole.ADMIN, AccountType.UIT, AccountStatus.ACTIVE);
        UserAccount target = account(userId, "Spammer", "spam@gmail.com", SystemRole.USER, AccountType.PERSONAL, AccountStatus.ACTIVE);

        when(userAccountRepository.findById(userId)).thenReturn(Optional.of(target));
        when(userAccountRepository.getReferenceById(adminId)).thenReturn(admin);
        when(userAccountRepository.save(any(UserAccount.class))).thenAnswer(inv -> inv.getArgument(0));
        when(forumPostRepository.countPostsByAuthorIds(List.of(userId))).thenReturn(List.of());
        when(documentRepository.countDocumentsByUploaderIds(List.of(userId))).thenReturn(List.of());

        AdminAccountResponse response = service.updateAccountStatus(
                adminId, userId, new UpdateAccountStatusRequest(AccountStatus.BANNED, "Spam liên tục"));

        assertThat(response.accountStatus()).isEqualTo(AccountStatus.BANNED);
        verify(refreshSessionRepository).revokeAllActiveByUserId(eq(userId), any(Instant.class));

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        assertThat(captor.getValue().getAction()).isEqualTo("ACCOUNT_BANNED");
        assertThat(captor.getValue().getTargetId()).isEqualTo(userId);
        assertThat(captor.getValue().getPurpose()).isEqualTo("Spam liên tục");
    }

    private static UserAccount account(
            UUID id,
            String fullName,
            String email,
            SystemRole role,
            AccountType type,
            AccountStatus status) {
        UserAccount u = new UserAccount();
        u.setId(id);
        u.setFullName(fullName);
        u.setEmail(email);
        u.setSystemRole(role);
        u.setAccountType(type);
        u.setAccountStatus(status);
        u.setCreatedAt(Instant.parse("2026-12-01T08:00:00Z"));
        return u;
    }
}
