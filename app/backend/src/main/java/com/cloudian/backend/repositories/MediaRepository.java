package com.cloudian.backend.repositories;

import java.util.UUID;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.models.Media;

public interface MediaRepository extends JpaRepository<Media, UUID> {

    @Query(value = """
            select media.*
            from public.media media
            join public.document_submission submission
              on submission.media_id = media.id
             and submission.status = 'PENDING_PROCESSING'
            where media.status = 'SCANNING'
              and (media.validation_retry_at is null or media.validation_retry_at <= current_timestamp)
            order by coalesce(media.validation_retry_at, media.created_at) asc,
                     media.created_at asc,
                     media.id asc
            limit 1
            for update of media skip locked
            """, nativeQuery = true)
    Optional<Media> lockNextScanningDocumentMedia();

    @Modifying(flushAutomatically = true)
    @Query("""
            update Media media
            set media.status = :nextStatus, media.verifiedEtag = :verifiedEtag
            where media.id = :mediaId and media.status = :expectedStatus
            """)
    int transitionIfStatus(
            @Param("mediaId") UUID mediaId,
            @Param("expectedStatus") MediaStatus expectedStatus,
            @Param("nextStatus") MediaStatus nextStatus,
            @Param("verifiedEtag") String verifiedEtag);
}
