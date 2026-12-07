package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.ChatMessageAttachment;
import com.cloudian.backend.models.ids.ChatMessageAttachmentId;

public interface ChatMessageAttachmentRepository
        extends JpaRepository<ChatMessageAttachment, ChatMessageAttachmentId> {

    /** Ảnh của nhiều tin trong 1 query, nạp sẵn media */
    @Query("""
            SELECT a
            FROM ChatMessageAttachment a
            JOIN FETCH a.media
            WHERE a.id.chatMessageId IN :messageIds
            ORDER BY a.id.chatMessageId, a.position
            """)
    List<ChatMessageAttachment> findWithMediaByMessageIds(
            @Param("messageIds") Collection<UUID> messageIds);

    /** Ảnh đã gắn vào tin nào đó chưa */
    boolean existsById_MediaIdIn(Collection<UUID> mediaIds);

    @Query("""
            SELECT COUNT(a.id.mediaId)
            FROM ChatMessageAttachment a
            WHERE a.message.server.id = :serverId
              AND a.message.deletedAt IS NULL
              AND LOWER(a.media.mimeType) LIKE 'image/%'
            """)
    long countImagesByServerId(@Param("serverId") UUID serverId);

    @Query("""
            SELECT COUNT(a.id.mediaId)
            FROM ChatMessageAttachment a
            WHERE a.message.server.id = :serverId
              AND a.message.deletedAt IS NULL
              AND LOWER(a.media.mimeType) NOT LIKE 'image/%'
            """)
    long countFilesByServerId(@Param("serverId") UUID serverId);

    @Query(
            value = """
                    SELECT a
                    FROM ChatMessageAttachment a
                    JOIN FETCH a.media
                    JOIN FETCH a.message m
                    WHERE m.server.id = :serverId
                      AND m.deletedAt IS NULL
                      AND LOWER(a.media.mimeType) LIKE 'image/%'
                    ORDER BY m.createdAt DESC, m.id DESC, a.position ASC
                    """,
            countQuery = """
                    SELECT COUNT(a.id.mediaId)
                    FROM ChatMessageAttachment a
                    WHERE a.message.server.id = :serverId
                      AND a.message.deletedAt IS NULL
                      AND LOWER(a.media.mimeType) LIKE 'image/%'
                    """)
    Page<ChatMessageAttachment> findImagesByServerId(
            @Param("serverId") UUID serverId,
            Pageable pageable);

    @Query(
            value = """
                    SELECT a
                    FROM ChatMessageAttachment a
                    JOIN FETCH a.media
                    JOIN FETCH a.message m
                    WHERE m.server.id = :serverId
                      AND m.deletedAt IS NULL
                      AND LOWER(a.media.mimeType) NOT LIKE 'image/%'
                    ORDER BY m.createdAt DESC, m.id DESC, a.position ASC
                    """,
            countQuery = """
                    SELECT COUNT(a.id.mediaId)
                    FROM ChatMessageAttachment a
                    WHERE a.message.server.id = :serverId
                      AND a.message.deletedAt IS NULL
                      AND LOWER(a.media.mimeType) NOT LIKE 'image/%'
                    """)
    Page<ChatMessageAttachment> findFilesByServerId(
            @Param("serverId") UUID serverId,
            Pageable pageable);
}
