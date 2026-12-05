package com.cloudian.backend.modules.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import com.cloudian.backend.commons.enums.NotificationKind;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.Notification;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.ServerInvite;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.notification.dto.NotificationListRequest;
import com.cloudian.backend.modules.notification.dto.NotificationListResponse;
import com.cloudian.backend.modules.notification.dto.UnreadNotificationCountResponse;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.NotificationRepository;
import com.cloudian.backend.repositories.OutboxEventRepository;
import com.cloudian.backend.repositories.ServerInviteRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;

import tools.jackson.databind.json.JsonMapper;

@ExtendWith(MockitoExtension.class)
class NotificationTabAndMetadataTests {

    @Mock
    private NotificationRepository notificationRepository;
    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private OutboxEventRepository outboxEventRepository;
    @Mock
    private UserProfileImageService userProfileImageService;
    @Mock
    private ServerInviteRepository serverInviteRepository;
    @Mock
    private ForumPostRepository forumPostRepository;
    @Mock
    private StorageService storageService;

    private NotificationService service;

    @BeforeEach
    void setUp() {
        service = new NotificationService(
                notificationRepository,
                userAccountRepository,
                outboxEventRepository,
                JsonMapper.builder().build(),
                userProfileImageService,
                serverInviteRepository,
                forumPostRepository,
                storageService);
    }

    @Test
    void listNotificationsFiltersByTabOnServerAndRejectsInvalidTab() {
        UUID userId = UUID.randomUUID();
        when(notificationRepository.findByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(
                eq(userId), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));
        when(notificationRepository.findByRecipient_IdAndKindInAndDeletedAtIsNull(
                eq(userId), any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        service.listNotifications(userId, new NotificationListRequest(0, 20, "unread"));
        verify(notificationRepository).findByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(
                eq(userId), any(Pageable.class));

        service.listNotifications(userId, new NotificationListRequest(0, 20, "invites"));
        verify(notificationRepository).findByRecipient_IdAndKindInAndDeletedAtIsNull(
                eq(userId), eq(List.of(NotificationKind.SERVER_INVITATION)), any(Pageable.class));

        service.listNotifications(userId, new NotificationListRequest(0, 20, "forum"));
        verify(notificationRepository).findByRecipient_IdAndKindInAndDeletedAtIsNull(
                eq(userId), eq(List.of(NotificationKind.FORUM_POST_APPROVED)), any(Pageable.class));

        assertThatThrownBy(() -> service.listNotifications(userId, new NotificationListRequest(0, 20, "unknown")))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void markAllAsReadUpdatesOnlyCurrentUserAndReturnsZero() {
        UUID userId = UUID.randomUUID();
        when(notificationRepository.markAllAsRead(eq(userId), any(Instant.class))).thenReturn(5);

        UnreadNotificationCountResponse response = service.markAllAsRead(userId);

        assertThat(response.unreadCount()).isZero();
        verify(notificationRepository).markAllAsRead(eq(userId), any(Instant.class));
    }

    @Test
    void listNotificationsEnrichesActorAndServerInviteAndForumPostThumbnails() {
        UUID recipientId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();
        UUID inviteId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();

        UserAccount actor = new UserAccount();
        actor.setId(actorId);
        actor.setFullName("Nguyễn Minh");
        actor.setAvatarUrl("user-avatars/minh.png");

        Notification inviteNotif = new Notification();
        inviteNotif.setId(UUID.randomUUID());
        inviteNotif.setActor(actor);
        inviteNotif.setKind(NotificationKind.SERVER_INVITATION);
        inviteNotif.setContent("invited you");
        inviteNotif.setRelatedEntityType("SERVER_INVITE");
        inviteNotif.setRelatedEntityId(inviteId);
        inviteNotif.setCreatedAt(Instant.parse("2026-12-05T10:00:00Z"));

        Notification postNotif = new Notification();
        postNotif.setId(UUID.randomUUID());
        postNotif.setActor(null); // system actor
        postNotif.setKind(NotificationKind.FORUM_POST_APPROVED);
        postNotif.setContent("approved");
        postNotif.setRelatedEntityType("FORUM_POST");
        postNotif.setRelatedEntityId(postId);
        postNotif.setCreatedAt(Instant.parse("2026-12-05T10:05:00Z"));

        Server server = new Server();
        server.setId(UUID.randomUUID());
        server.setGroupImageUrl("server-images/group.png");
        ServerInvite invite = new ServerInvite();
        invite.setId(inviteId);
        invite.setServer(server);

        ForumPost post = new ForumPost();
        post.setId(postId);
        post.setCoverImageKey("forum-covers/post.png");

        when(notificationRepository.findByRecipient_IdAndDeletedAtIsNull(eq(recipientId), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(inviteNotif, postNotif), PageRequest.of(0, 20), 2));
        when(userAccountRepository.findAllById(any())).thenReturn(List.of(actor));
        when(userProfileImageService.resolveAvatarUrl("user-avatars/minh.png"))
                .thenReturn("https://cdn.example/minh.png");
        when(serverInviteRepository.findAllWithServerByIdIn(any())).thenReturn(List.of(invite));
        when(forumPostRepository.findAllById(any())).thenReturn(List.of(post));
        when(storageService.presignedGetUrl("server-images/group.png"))
                .thenReturn("https://cdn.example/group.png");
        when(storageService.presignedGetUrl("forum-covers/post.png"))
                .thenReturn("https://cdn.example/post.png");

        NotificationListResponse response = service.listNotifications(
                recipientId, new NotificationListRequest(0, 20, "all"));

        assertThat(response.notifications()).hasSize(2);
        assertThat(response.notifications().get(0).actorName()).isEqualTo("Nguyễn Minh");
        assertThat(response.notifications().get(0).actorAvatarUrl()).isEqualTo("https://cdn.example/minh.png");
        assertThat(response.notifications().get(0).thumbnailUrl()).isEqualTo("https://cdn.example/group.png");

        assertThat(response.notifications().get(1).actorName()).isEqualTo("Hệ thống");
        assertThat(response.notifications().get(1).actorAvatarUrl()).isNull();
        assertThat(response.notifications().get(1).thumbnailUrl()).isEqualTo("https://cdn.example/post.png");
    }
}
