package com.cloudian.backend.modules.notification;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.NotificationKind;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.Notification;
import com.cloudian.backend.models.OutboxEvent;
import com.cloudian.backend.models.ServerInvite;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.notification.dto.NotificationListRequest;
import com.cloudian.backend.modules.notification.dto.NotificationListResponse;
import com.cloudian.backend.modules.notification.dto.NotificationResponse;
import com.cloudian.backend.modules.notification.dto.SendAdminMessageRequest;
import com.cloudian.backend.modules.notification.dto.UnreadNotificationCountResponse;
import com.cloudian.backend.modules.notification.messaging.NotificationCreatedEvent;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.NotificationRepository;
import com.cloudian.backend.repositories.OutboxEventRepository;
import com.cloudian.backend.repositories.ServerInviteRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class NotificationService {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationService.class);
    private static final String NOTIFICATION_ENTITY_TYPE = "NOTIFICATION";
    private static final String NOTIFICATION_CREATED_EVENT_TYPE = "NOTIFICATION_CREATED";
    private static final String SYSTEM_ACTOR_NAME = "Hệ thống";
    private static final List<NotificationKind> INVITE_KINDS = List.of(NotificationKind.SERVER_INVITATION);
    private static final List<NotificationKind> MODERATION_KINDS = List.of(
            NotificationKind.DOCUMENT_REJECTED,
            NotificationKind.DOCUMENT_STATUS_CHANGED,
            NotificationKind.DOCUMENT_REPORTED,
            NotificationKind.ADMIN_MESSAGE);
    private static final List<NotificationKind> FORUM_KINDS = List.of(NotificationKind.FORUM_POST_APPROVED);

    private final NotificationRepository notificationRepository;
    private final UserAccountRepository userAccountRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final JsonMapper jsonMapper;
    private final UserProfileImageService userProfileImageService;
    private final ServerInviteRepository serverInviteRepository;
    private final ForumPostRepository forumPostRepository;
    private final StorageService storageService;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserAccountRepository userAccountRepository,
            OutboxEventRepository outboxEventRepository,
            JsonMapper jsonMapper) {
        this(
                notificationRepository,
                userAccountRepository,
                outboxEventRepository,
                jsonMapper,
                null,
                null,
                null,
                null);
    }

    @Autowired
    public NotificationService(
            NotificationRepository notificationRepository,
            UserAccountRepository userAccountRepository,
            OutboxEventRepository outboxEventRepository,
            JsonMapper jsonMapper,
            UserProfileImageService userProfileImageService,
            ServerInviteRepository serverInviteRepository,
            ForumPostRepository forumPostRepository,
            StorageService storageService) {
        this.notificationRepository = notificationRepository;
        this.userAccountRepository = userAccountRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.jsonMapper = jsonMapper;
        this.userProfileImageService = userProfileImageService;
        this.serverInviteRepository = serverInviteRepository;
        this.forumPostRepository = forumPostRepository;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public NotificationListResponse listNotifications(
            UUID recipientUserId,
            NotificationListRequest request) {
        Pageable pageable = PageRequest.of(
                request.page(),
                request.size(),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));

        Page<Notification> notificationPage = queryByTab(recipientUserId, request.tab(), pageable);
        List<Notification> content = notificationPage.getContent();
        List<NotificationResponse> responses = enrichNotifications(content);

        return new NotificationListResponse(
                responses,
                notificationPage.getNumber(),
                notificationPage.getSize(),
                notificationPage.getTotalElements(),
                notificationPage.getTotalPages());
    }

    private Page<Notification> queryByTab(UUID recipientUserId, String tab, Pageable pageable) {
        return switch (tab) {
            case "all" -> notificationRepository.findByRecipient_IdAndDeletedAtIsNull(recipientUserId, pageable);
            case "unread" -> notificationRepository
                    .findByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(recipientUserId, pageable);
            case "invites" -> notificationRepository
                    .findByRecipient_IdAndKindInAndDeletedAtIsNull(recipientUserId, INVITE_KINDS, pageable);
            case "moderation" -> notificationRepository
                    .findByRecipient_IdAndKindInAndDeletedAtIsNull(recipientUserId, MODERATION_KINDS, pageable);
            case "forum" -> notificationRepository
                    .findByRecipient_IdAndKindInAndDeletedAtIsNull(recipientUserId, FORUM_KINDS, pageable);
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid notification tab.");
        };
    }

    private List<NotificationResponse> enrichNotifications(List<Notification> notifications) {
        if (notifications.isEmpty()) {
            return List.of();
        }
        // Preserve legacy unit-test expectations when enrichment services are not wired.
        boolean enrichEnabled = userProfileImageService != null
                || serverInviteRepository != null
                || forumPostRepository != null;
        if (!enrichEnabled) {
            return notifications.stream().map(NotificationResponse::from).toList();
        }

        Set<UUID> actorIds = new HashSet<>();
        Set<UUID> inviteIds = new HashSet<>();
        Set<UUID> postIds = new HashSet<>();
        for (Notification n : notifications) {
            if (n.getActor() != null && n.getActor().getId() != null) {
                actorIds.add(n.getActor().getId());
            }
            if (n.getRelatedEntityId() != null) {
                if (n.getKind() == NotificationKind.SERVER_INVITATION) {
                    inviteIds.add(n.getRelatedEntityId());
                } else if (n.getKind() == NotificationKind.FORUM_POST_APPROVED) {
                    postIds.add(n.getRelatedEntityId());
                }
            }
        }

        Map<UUID, UserAccount> actorsById = new HashMap<>();
        if (!actorIds.isEmpty()) {
            for (UserAccount account : userAccountRepository.findAllById(actorIds)) {
                actorsById.put(account.getId(), account);
            }
        }

        Map<UUID, String> inviteThumbnails = new HashMap<>();
        if (!inviteIds.isEmpty() && serverInviteRepository != null) {
            for (ServerInvite invite : serverInviteRepository.findAllWithServerByIdIn(inviteIds)) {
                if (invite.getServer() != null) {
                    String signed = signObjectKey(invite.getServer().getGroupImageUrl());
                    if (signed != null) {
                        inviteThumbnails.put(invite.getId(), signed);
                    }
                }
            }
        }

        Map<UUID, String> postThumbnails = new HashMap<>();
        if (!postIds.isEmpty() && forumPostRepository != null) {
            for (ForumPost post : forumPostRepository.findAllById(postIds)) {
                String signed = signObjectKey(post.getCoverImageKey());
                if (signed != null) {
                    postThumbnails.put(post.getId(), signed);
                }
            }
        }

        return notifications.stream().map(n -> {
            UUID actorId = n.getActor() == null ? null : n.getActor().getId();
            UserAccount actor = actorId == null ? null : actorsById.get(actorId);
            String actorName = (actor != null && actor.getFullName() != null && !actor.getFullName().isBlank())
                    ? actor.getFullName()
                    : SYSTEM_ACTOR_NAME;
            String actorAvatarUrl = actor != null ? resolveAvatarUrl(actor.getAvatarUrl()) : null;
            String thumbnailUrl = null;
            if (n.getRelatedEntityId() != null) {
                if (n.getKind() == NotificationKind.SERVER_INVITATION) {
                    thumbnailUrl = inviteThumbnails.get(n.getRelatedEntityId());
                } else if (n.getKind() == NotificationKind.FORUM_POST_APPROVED) {
                    thumbnailUrl = postThumbnails.get(n.getRelatedEntityId());
                }
            }
            return NotificationResponse.from(n, actorName, actorAvatarUrl, thumbnailUrl);
        }).toList();
    }

    private String resolveAvatarUrl(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign notification actor avatar URL for {}", objectKey, exception);
            return null;
        }
    }

    private String signObjectKey(String objectKey) {
        if (storageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return storageService.presignedGetUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign notification thumbnail URL for {}", objectKey, exception);
            return null;
        }
    }

    @Transactional(readOnly = true)
    public NotificationResponse getNotification(UUID recipientUserId, UUID notificationId) {
        return NotificationResponse.from(findVisibleNotification(recipientUserId, notificationId));
    }

    @Transactional(readOnly = true)
    public UnreadNotificationCountResponse getUnreadCount(UUID recipientUserId) {
        long unreadCount = notificationRepository
                .countByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(recipientUserId);
        return new UnreadNotificationCountResponse(unreadCount);
    }

    @Transactional
    public void markAsRead(UUID recipientUserId, UUID notificationId) {
        Notification notification = findVisibleNotification(recipientUserId, notificationId);
        if (notification.getReadAt() != null) {
            return;
        }

        notification.setReadAt(Instant.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public UnreadNotificationCountResponse markAllAsRead(UUID recipientUserId) {
        notificationRepository.markAllAsRead(recipientUserId, Instant.now());
        return new UnreadNotificationCountResponse(0);
    }

    @Transactional
    public void deleteNotification(UUID recipientUserId, UUID notificationId) {
        Notification notification = findVisibleNotification(recipientUserId, notificationId);
        notification.setDeletedAt(Instant.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public NotificationResponse sendAdminMessage(UUID adminUserId, SendAdminMessageRequest request) {
        UserAccount admin = userAccountRepository.findById(adminUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authentication is required."));
        UserAccount recipient = userAccountRepository.findById(request.recipientUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Recipient not found."));

        Notification notification = new Notification();
        notification.setActor(admin);
        notification.setRecipient(recipient);
        notification.setKind(NotificationKind.ADMIN_MESSAGE);
        notification.setContent(request.content());

        Notification savedNotification = saveWithOutbox(notification);
        return NotificationResponse.from(savedNotification);
    }

    private Notification findVisibleNotification(UUID recipientUserId, UUID notificationId) {
        return notificationRepository
                .findByIdAndRecipient_IdAndDeletedAtIsNull(notificationId, recipientUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));
    }

    private OutboxEvent toOutboxEvent(Notification notification) {
        OutboxEvent event = new OutboxEvent();
        event.setEntityType(NOTIFICATION_ENTITY_TYPE);
        event.setEntityId(notification.getId());
        event.setEventType(NOTIFICATION_CREATED_EVENT_TYPE);
        event.setPayload(serialize(NotificationCreatedEvent.from(notification)));
        return event;
    }

    private String serialize(NotificationCreatedEvent event) {
        try {
            return jsonMapper.writeValueAsString(event);
        } catch (JacksonException exception) {
            throw new IllegalStateException("Could not serialize notification outbox event.", exception);
        }
    }

    @Transactional
    public void createServerInvitationNotification(
            UserAccount actor,
            UserAccount recipient,
            UUID inviteId,
            String serverName) {

        Notification notification = new Notification();
        notification.setActor(actor);
        notification.setRecipient(recipient);
        notification.setKind(NotificationKind.SERVER_INVITATION);
        String actorName = actor.getFullName() != null && !actor.getFullName().isBlank()
                ? actor.getFullName()
                : actor.getEmail();
        notification.setContent(
                actorName + " đã mời bạn tham gia server \"" + serverName + "\".");
        notification.setRelatedEntityType("SERVER_INVITE");
        notification.setRelatedEntityId(inviteId);

        saveWithOutbox(notification);
    }

    @Transactional
    public void createDocumentRejectedNotification(
            UserAccount admin,
            UserAccount recipient,
            UUID submissionId,
            String documentTitle,
            String rejectionReason) {
        Notification notification = new Notification();
        notification.setActor(admin);
        notification.setRecipient(recipient);
        notification.setKind(NotificationKind.DOCUMENT_REJECTED);
        notification.setContent("Tài liệu \"" + documentTitle + "\" bị từ chối. Lý do: " + rejectionReason);
        notification.setRelatedEntityType("DOCUMENT_SUBMISSION");
        notification.setRelatedEntityId(submissionId);

        saveWithOutbox(notification);
    }

    @Transactional
    public void createDocumentStatusChangedNotification(
            UserAccount admin,
            UserAccount recipient,
            UUID submissionId,
            String documentTitle,
            String previousStatusLabel,
            String newStatusLabel,
            boolean rejected,
            String reason) {
        Notification notification = new Notification();
        notification.setActor(admin);
        notification.setRecipient(recipient);
        // Rejections keep their dedicated kind so clients can offer the resubmission action.
        notification.setKind(rejected ? NotificationKind.DOCUMENT_REJECTED : NotificationKind.DOCUMENT_STATUS_CHANGED);
        notification.setContent("Tài liệu \"" + documentTitle + "\" đã được chuyển từ \""
                + previousStatusLabel + "\" sang \"" + newStatusLabel + "\". Lý do: " + reason);
        notification.setRelatedEntityType("DOCUMENT_SUBMISSION");
        notification.setRelatedEntityId(submissionId);

        saveWithOutbox(notification);
    }

    /** Báo cho tác giả khi bài diễn đàn được duyệt */
    public void createForumPostApprovedNotification(
            UserAccount admin,
            UserAccount recipient,
            UUID postId,
            String postTitle) {
        Notification notification = new Notification();
        notification.setActor(admin);
        notification.setRecipient(recipient);
        notification.setKind(NotificationKind.FORUM_POST_APPROVED);
        notification.setContent("Bài viết \"" + postTitle + "\" của bạn đã được duyệt và hiển thị trên diễn đàn.");
        notification.setRelatedEntityType("FORUM_POST");
        notification.setRelatedEntityId(postId);

        saveWithOutbox(notification);
    }

    private Notification saveWithOutbox(Notification notification) {
        Notification savedNotification = notificationRepository.save(notification);
        outboxEventRepository.save(toOutboxEvent(savedNotification));
        return savedNotification;
    }
}
