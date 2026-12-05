package com.cloudian.backend.repositories;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.UserAccount;

/** Truy vấn chỉ đọc cho trang chủ, giới hạn trong các server người dùng đang tham gia */
public interface HomeQueryRepository extends Repository<ChatMessage, UUID> {

    /** Tin mới nhất của người khác, chưa thu hồi */
    @Query("""
            SELECT m FROM ChatMessage m
            JOIN FETCH m.server s
            JOIN FETCH m.sender
            WHERE m.deletedAt IS NULL
              AND m.messageType = com.cloudian.backend.commons.enums.ChatMessageType.USER
              AND s.deletedAt IS NULL
              AND m.sender.id <> :userId
              AND EXISTS (
                  SELECT 1 FROM ServerMembership sm
                  WHERE sm.server = s AND sm.user.id = :userId AND sm.leftAt IS NULL)
            ORDER BY m.createdAt DESC, m.id DESC
            """)
    List<ChatMessage> findRecentMessagesInMyServers(@Param("userId") UUID userId, Pageable pageable);

    /** Server đang có cuộc gọi */
    @Query("""
            SELECT DISTINCT c.server.id FROM CallSession c
            WHERE c.status = com.cloudian.backend.commons.enums.CallStatus.ACTIVE
              AND c.server.deletedAt IS NULL
              AND EXISTS (
                  SELECT 1 FROM ServerMembership sm
                  WHERE sm.server = c.server AND sm.user.id = :userId AND sm.leftAt IS NULL)
            """)
    List<UUID> findCallingServerIds(@Param("userId") UUID userId);

    /** Thành viên chung ít nhất một server hoạt động với người dùng hiện tại */
    @Query("""
            SELECT DISTINCT sm.user FROM ServerMembership sm
            WHERE sm.leftAt IS NULL
              AND sm.server.deletedAt IS NULL
              AND sm.user.id <> :userId
              AND sm.server.id IN (
                  SELECT mine.server.id FROM ServerMembership mine
                  WHERE mine.user.id = :userId
                    AND mine.leftAt IS NULL
                    AND mine.server.deletedAt IS NULL)
            ORDER BY sm.user.fullName ASC
            """)
    List<UserAccount> findPeersInMyServers(@Param("userId") UUID userId);
}
