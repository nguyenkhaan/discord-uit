package com.cloudian.backend.repositories;

import java.time.Instant;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.cloudian.backend.commons.enums.NotificationKind;
import com.cloudian.backend.models.Notification;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    Page<Notification> findByRecipient_IdAndDeletedAtIsNull(UUID recipientUserId, Pageable pageable);

    Page<Notification> findByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(UUID recipientUserId, Pageable pageable);

    Page<Notification> findByRecipient_IdAndKindInAndDeletedAtIsNull(
            UUID recipientUserId,
            Collection<NotificationKind> kinds,
            Pageable pageable);

    Optional<Notification> findByIdAndRecipient_IdAndDeletedAtIsNull(UUID notificationId, UUID recipientUserId);

    long countByRecipient_IdAndReadAtIsNullAndDeletedAtIsNull(UUID recipientUserId);

    @Modifying
    @Query("""
            UPDATE Notification n
            SET n.readAt = :readAt
            WHERE n.recipient.id = :recipientUserId
              AND n.readAt IS NULL
              AND n.deletedAt IS NULL
            """)
    int markAllAsRead(
            @Param("recipientUserId") UUID recipientUserId,
            @Param("readAt") Instant readAt);
}
