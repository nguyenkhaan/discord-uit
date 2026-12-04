
package com.cloudian.backend.repositories;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.models.Document;

import jakarta.persistence.LockModeType;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    // ===== PROFILE: MY DOCUMENTS =====

    @Query(value = """
            select d
            from Document d
            where d.uploadedBy.id = :userId
              and d.removedAt is null
              and d.visibilityStatus <> :removedVisibility
              and (
                  lower(d.title) like concat(concat('%', lower(:keyword)), '%')
                  or lower(coalesce(d.description, '')) like concat(concat('%', lower(:keyword)), '%')
                  or lower(d.media.fileName) like concat(concat('%', lower(:keyword)), '%')
              )
              and (
                  :status is null
                  or exists (
                      select submission.id
                      from DocumentSubmission submission
                      where submission.document.id = d.id
                        and submission.status = :status
                        and submission.submittedAt = (
                            select max(latest.submittedAt)
                            from DocumentSubmission latest
                            where latest.document.id = d.id
                        )
                  )
                  or (
                      :status = :pendingProcessing
                      and not exists (
                          select submission.id
                          from DocumentSubmission submission
                          where submission.document.id = d.id
                      )
                  )
              )
            """, countQuery = """
            select count(d)
            from Document d
            where d.uploadedBy.id = :userId
              and d.removedAt is null
              and d.visibilityStatus <> :removedVisibility
              and (
                  lower(d.title) like concat(concat('%', lower(:keyword)), '%')
                  or lower(coalesce(d.description, '')) like concat(concat('%', lower(:keyword)), '%')
                  or lower(d.media.fileName) like concat(concat('%', lower(:keyword)), '%')
              )
              and (
                  :status is null
                  or exists (
                      select submission.id
                      from DocumentSubmission submission
                      where submission.document.id = d.id
                        and submission.status = :status
                        and submission.submittedAt = (
                            select max(latest.submittedAt)
                            from DocumentSubmission latest
                            where latest.document.id = d.id
                        )
                  )
                  or (
                      :status = :pendingProcessing
                      and not exists (
                          select submission.id
                          from DocumentSubmission submission
                          where submission.document.id = d.id
                      )
                  )
              )
            """)
    Page<Document> searchOwnedDocuments(
            @Param("userId") UUID userId,
            @Param("keyword") String keyword,
            @Param("status") DocumentSubmissionStatus status,
            @Param("pendingProcessing") DocumentSubmissionStatus pendingProcessing,
            @Param("removedVisibility") DocumentVisibilityStatus removedVisibility,
            Pageable pageable);

    Optional<Document> findByIdAndUploadedBy_IdAndRemovedAtIsNullAndVisibilityStatusNot(
            UUID id,
            UUID uploadedById,
            DocumentVisibilityStatus visibilityStatus);

    // ===== DEV: DOCUMENT MANAGEMENT =====

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID documentId);

    Optional<Document> findBySlug(String slug);

    @Query(value = """
            select d.id
            from public.document d
            join public.document_submission s
              on s.document_id = d.id and s.status = 'APPROVED'
            join public.media m
              on m.id = s.media_id and m.status = 'READY'
            where d.visibility_status = 'PUBLIC'
              and s.id = (
                  select latest.id
                  from public.document_submission latest
                  where latest.document_id = d.id
                  order by latest.submitted_at desc, latest.id desc
                  limit 1
              )
              and (:collectionSlug is null or exists (
                  select 1
                  from public.document_collection dc
                  join public.collection c on c.id = dc.collection_id
                  where dc.document_id = d.id and c.slug = :collectionSlug
              ))
              and (:tagSlug is null or exists (
                  select 1
                  from public.document_tag dt
                  join public.tag t on t.id = dt.tag_id
                  where dt.document_id = d.id and t.slug = :tagSlug
              ))
              and (:query is null or btrim(:query) = ''
                   or to_tsvector('simple', coalesce(d.title, ''))
                      @@ websearch_to_tsquery('simple', :query))
            order by d.updated_at desc, d.id
            limit :resultLimit
            """, nativeQuery = true)
    List<UUID> searchPublicDocumentIds(
            @Param("query") String query,
            @Param("collectionSlug") String collectionSlug,
            @Param("tagSlug") String tagSlug,
            @Param("resultLimit") int resultLimit);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select document from Document document where document.id = :documentId")
    Optional<Document> findByIdForUpdate(@Param("documentId") UUID documentId);
}
