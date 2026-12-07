package com.cloudian.backend.modules.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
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

import com.cloudian.backend.commons.enums.ServerStatus;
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

@ExtendWith(MockitoExtension.class)
class AdminServerServiceTest {

    @Mock
    private ServerRepository serverRepository;
    @Mock
    private ServerMembershipRepository membershipRepository;
    @Mock
    private AuditLogRepository auditLogRepository;
    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private StorageService storageService;
    @Mock
    private UserProfileImageService userProfileImageService;

    private AdminServerService service;

    @BeforeEach
    void setUp() {
        service = new AdminServerService(
                serverRepository,
                membershipRepository,
                auditLogRepository,
                userAccountRepository,
                storageService,
                userProfileImageService);
    }

    @Test
    void listServersReturnsPaginatedServersWithSignedImageAndMemberCount() {
        UUID serverId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UserAccount owner = new UserAccount();
        owner.setId(ownerId);
        owner.setFullName("Nguyễn An");
        owner.setAvatarUrl("user-avatars/an.png");

        Server server = new Server();
        server.setId(serverId);
        server.setName("SE347 Study");
        server.setDescription("Nhóm học tập");
        server.setGroupImageUrl("server-images/s1.png");
        server.setCreatedBy(owner);
        server.setStatus(ServerStatus.ACTIVE);
        server.setCreatedAt(Instant.parse("2026-12-01T10:00:00Z"));

        when(serverRepository.searchAdminServersOrderByMembers(eq(""), eq(null), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(server), PageRequest.of(0, 20), 1));
        when(membershipRepository.countActiveByServerIds(List.of(serverId)))
                .thenReturn(List.of(new ServerMemberCount(serverId, 18L)));
        when(storageService.presignedGetUrl("server-images/s1.png")).thenReturn("https://cdn.example/s1.png");
        when(userProfileImageService.resolveAvatarUrl("user-avatars/an.png"))
                .thenReturn("https://cdn.example/an.png");

        AdminServerPageResponse page = service.listServers("", null, "MOST_MEMBERS", 0, 20);

        assertThat(page.totalElements()).isEqualTo(1);
        assertThat(page.items().get(0).name()).isEqualTo("SE347 Study");
        assertThat(page.items().get(0).memberCount()).isEqualTo(18L);
        assertThat(page.items().get(0).groupImageUrl()).isEqualTo("https://cdn.example/s1.png");
        assertThat(page.items().get(0).ownerAvatarUrl()).isEqualTo("https://cdn.example/an.png");
    }

    @Test
    void updateServerStatusPersistsStatusAndRecordsAuditLog() {
        UUID adminId = UUID.randomUUID();
        UUID serverId = UUID.randomUUID();
        UserAccount admin = new UserAccount();
        admin.setId(adminId);
        Server server = new Server();
        server.setId(serverId);
        server.setName("Server A");
        server.setStatus(ServerStatus.ACTIVE);
        server.setCreatedAt(Instant.parse("2026-12-01T10:00:00Z"));

        when(serverRepository.findByIdAndDeletedAtIsNullForUpdate(serverId)).thenReturn(Optional.of(server));
        when(serverRepository.save(any(Server.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userAccountRepository.getReferenceById(adminId)).thenReturn(admin);
        when(membershipRepository.countByServerIdAndLeftAtIsNull(serverId)).thenReturn(5L);

        AdminServerResponse response = service.updateServerStatus(
                adminId, serverId, new AdminUpdateServerStatusRequest(ServerStatus.LOCKED, "Tạm khóa do spam"));

        assertThat(response.status()).isEqualTo(ServerStatus.LOCKED);
        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        assertThat(captor.getValue().getAction()).isEqualTo("ADMIN_SERVER_STATUS_UPDATED");
        assertThat(captor.getValue().getTargetId()).isEqualTo(serverId);
        assertThat(captor.getValue().getPurpose()).isEqualTo("Tạm khóa do spam");
    }
}
