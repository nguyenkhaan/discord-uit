package com.cloudian.backend.modules.serverinvite;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.ServerInviteStatus;
import com.cloudian.backend.commons.enums.ServerInviteType;
import com.cloudian.backend.commons.enums.ServerMemberRole;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.ServerInvite;
import com.cloudian.backend.models.ServerMembership;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.notification.NotificationService;
import com.cloudian.backend.modules.realtime.PresenceService;
import com.cloudian.backend.modules.server.ServerMemberCount;
import com.cloudian.backend.modules.server.ServerService;
import com.cloudian.backend.modules.server.dto.ServerResponse;
import com.cloudian.backend.modules.serverinvite.directinvite.DirectInviteService;
import com.cloudian.backend.modules.serverinvite.directinvite.dto.MyDirectInviteResponse;
import com.cloudian.backend.modules.serverinvite.directinvite.dto.ServerDirectInviteResponse;
import com.cloudian.backend.modules.serverinvite.invitelink.InviteLinkService;
import com.cloudian.backend.modules.serverinvite.invitelink.dto.InviteLinkDetailsResponse;
import com.cloudian.backend.modules.serverinvite.messaging.ServerInviteEventWriter;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.ServerInviteRepository;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.utils.TokenHashUtil;

class ServerInviteAndPreviewTests {

    @Test
    void inviteLinkDetailsSignsGroupImageUrlAndExposesInviterNameWithoutEmail() {
        ServerInviteRepository inviteRepo = mock(ServerInviteRepository.class);
        ServerRepository serverRepo = mock(ServerRepository.class);
        ServerMembershipRepository membershipRepo = mock(ServerMembershipRepository.class);
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        ServerInviteEventWriter eventWriter = mock(ServerInviteEventWriter.class);
        StorageService storageService = mock(StorageService.class);

        InviteLinkService service = new InviteLinkService(
                inviteRepo, serverRepo, membershipRepo, userRepo, eventWriter, storageService);

        UUID serverId = UUID.randomUUID();
        Server server = server(serverId, "Nhóm SE347", "Ôn thi cuối kỳ", "server-images/s1.png");
        UserAccount creator = user(UUID.randomUUID(), "Nguyễn An", "secret@uit.edu.vn", null);

        ServerInvite invite = new ServerInvite();
        invite.setServer(server);
        invite.setCreatedBy(creator);
        invite.setInviteType(ServerInviteType.LINK);
        invite.setStatus(ServerInviteStatus.PENDING);
        invite.setMaxUses(10);
        invite.setUseCount(2);
        invite.setExpiresAt(Instant.now().plusSeconds(3600));

        String rawToken = "valid-token-123";
        when(inviteRepo.findByTokenHash(TokenHashUtil.sha256Hex(rawToken))).thenReturn(Optional.of(invite));
        when(membershipRepo.countByServerIdAndLeftAtIsNull(serverId)).thenReturn(14L);
        when(storageService.presignedGetUrl("server-images/s1.png")).thenReturn("https://minio.local/signed-s1.png");

        InviteLinkDetailsResponse details = service.getInviteLinkDetails(rawToken);

        assertThat(details.groupImageUrl()).isEqualTo("https://minio.local/signed-s1.png");
        assertThat(details.description()).isEqualTo("Ôn thi cuối kỳ");
        assertThat(details.memberCount()).isEqualTo(14L);
        assertThat(details.inviterName()).isEqualTo("Nguyễn An");
        assertThat(details.inviterName()).doesNotContain("@");
    }

    @Test
    void directInvitesSignImagesCountMembersAndListPendingSentForOwnerOnly() {
        ServerInviteRepository inviteRepo = mock(ServerInviteRepository.class);
        ServerRepository serverRepo = mock(ServerRepository.class);
        ServerMembershipRepository membershipRepo = mock(ServerMembershipRepository.class);
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        NotificationService notificationService = mock(NotificationService.class);
        ServerInviteEventWriter eventWriter = mock(ServerInviteEventWriter.class);
        StorageService storageService = mock(StorageService.class);
        UserProfileImageService profileImageService = mock(UserProfileImageService.class);

        DirectInviteService service = new DirectInviteService(
                inviteRepo, serverRepo, membershipRepo, userRepo, notificationService, eventWriter,
                storageService, profileImageService);

        UUID serverId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UUID recipientId = UUID.randomUUID();
        Server server = server(serverId, "Nhóm AI", null, "server-images/ai.png");
        UserAccount owner = user(ownerId, "Chủ Nhóm", "owner@example.com", null);
        UserAccount recipient = user(recipientId, "Bạn Mới", "new@example.com", "user-avatars/new.png");

        ServerInvite invite = new ServerInvite();
        invite.setId(UUID.randomUUID());
        invite.setServer(server);
        invite.setCreatedBy(owner);
        invite.setRecipient(recipient);
        invite.setInviteType(ServerInviteType.DIRECT);
        invite.setStatus(ServerInviteStatus.PENDING);
        invite.setCreatedAt(Instant.now());

        when(inviteRepo.findByRecipient_IdAndInviteTypeAndStatusOrderByCreatedAtDesc(
                recipientId, ServerInviteType.DIRECT, ServerInviteStatus.PENDING))
                .thenReturn(List.of(invite));
        when(membershipRepo.countActiveByServerIds(List.of(serverId)))
                .thenReturn(List.of(new ServerMemberCount(serverId, 9L)));
        when(storageService.presignedGetUrl("server-images/ai.png")).thenReturn("https://minio.local/ai.png");

        List<MyDirectInviteResponse> myInvites = service.getMyDirectInvites(recipientId);
        assertThat(myInvites).hasSize(1);
        assertThat(myInvites.get(0).groupImageUrl()).isEqualTo("https://minio.local/ai.png");
        assertThat(myInvites.get(0).memberCount()).isEqualTo(9L);

        when(serverRepo.findByIdAndDeletedAtIsNull(serverId)).thenReturn(Optional.of(server));
        when(membershipRepo.existsByServer_IdAndUser_IdAndRoleAndLeftAtIsNull(
                serverId, ownerId, ServerMemberRole.OWNER)).thenReturn(true);
        when(inviteRepo.findPendingDirectInvitesByServerId(
                serverId, ServerInviteType.DIRECT, ServerInviteStatus.PENDING))
                .thenReturn(List.of(invite));
        when(profileImageService.resolveAvatarUrl("user-avatars/new.png")).thenReturn("https://minio.local/new.png");

        List<ServerDirectInviteResponse> sent = service.getPendingDirectInvitesForServer(serverId, ownerId);
        assertThat(sent).hasSize(1);
        assertThat(sent.get(0).recipientFullName()).isEqualTo("Bạn Mới");
        assertThat(sent.get(0).recipientAvatarUrl()).isEqualTo("https://minio.local/new.png");

        UUID nonOwnerId = UUID.randomUUID();
        when(membershipRepo.existsByServer_IdAndUser_IdAndRoleAndLeftAtIsNull(
                serverId, nonOwnerId, ServerMemberRole.OWNER)).thenReturn(false);
        assertThatThrownBy(() -> service.getPendingDirectInvitesForServer(serverId, nonOwnerId))
                .isInstanceOfSatisfying(ApiException.class, ex ->
                        assertThat(ex.getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
    }

    @Test
    void listMineCapsMemberPreviewsAtFourAndSignsAvatarUrls() {
        ServerRepository serverRepo = mock(ServerRepository.class);
        ServerMembershipRepository membershipRepo = mock(ServerMembershipRepository.class);
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        ImageUploadService imageUploadService = mock(ImageUploadService.class);
        StorageService storageService = mock(StorageService.class);
        PresenceService presenceService = mock(PresenceService.class);
        UserProfileImageService profileImageService = mock(UserProfileImageService.class);

        ServerService service = new ServerService(
                serverRepo, membershipRepo, userRepo, imageUploadService, storageService,
                presenceService, profileImageService);

        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        Server server = server(serverId, "Nhóm 5 người", null, null);
        ServerMembership myMembership = membership(server, user(userId, "Người 1", "1@ex.com", "a/1.png"), ServerMemberRole.OWNER);

        List<ServerMembership> fiveMembers = List.of(
                myMembership,
                membership(server, user(UUID.randomUUID(), "Người 2", "2@ex.com", "a/2.png"), ServerMemberRole.MEMBER),
                membership(server, user(UUID.randomUUID(), "Người 3", "3@ex.com", null), ServerMemberRole.MEMBER),
                membership(server, user(UUID.randomUUID(), "Người 4", "4@ex.com", "a/4.png"), ServerMemberRole.MEMBER),
                membership(server, user(UUID.randomUUID(), "Người 5", "5@ex.com", "a/5.png"), ServerMemberRole.MEMBER));

        when(membershipRepo.findActiveByUserId(userId)).thenReturn(List.of(myMembership));
        when(membershipRepo.countActiveByServerIds(List.of(serverId)))
                .thenReturn(List.of(new ServerMemberCount(serverId, 5L)));
        when(membershipRepo.findActiveUserIdsByServerIds(anyList())).thenReturn(List.of());
        when(membershipRepo.findActiveWithUserByServerIds(List.of(serverId))).thenReturn(fiveMembers);
        when(profileImageService.resolveAvatarUrl(any())).thenAnswer(inv -> "https://minio.local/" + inv.getArgument(0));

        List<ServerResponse> servers = service.listMine(userId);

        assertThat(servers).hasSize(1);
        assertThat(servers.get(0).memberPreviews()).hasSize(4);
        assertThat(servers.get(0).memberPreviews().get(0).fullName()).isEqualTo("Người 1");
        assertThat(servers.get(0).memberPreviews().get(0).avatarUrl()).isEqualTo("https://minio.local/a/1.png");
        assertThat(servers.get(0).memberPreviews().get(2).avatarUrl()).isNull();
    }

    private static Server server(UUID id, String name, String description, String groupImageUrl) {
        Server server = new Server();
        server.setId(id);
        server.setName(name);
        server.setDescription(description);
        server.setGroupImageUrl(groupImageUrl);
        server.setStatus(ServerStatus.ACTIVE);
        server.setCreatedAt(Instant.now());
        return server;
    }

    private static UserAccount user(UUID id, String fullName, String email, String avatarUrl) {
        UserAccount user = new UserAccount();
        user.setId(id);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setAvatarUrl(avatarUrl);
        return user;
    }

    private static ServerMembership membership(Server server, UserAccount user, ServerMemberRole role) {
        ServerMembership membership = new ServerMembership();
        membership.setServer(server);
        membership.setUser(user);
        membership.setRole(role);
        membership.setJoinedAt(Instant.now());
        return membership;
    }
}
