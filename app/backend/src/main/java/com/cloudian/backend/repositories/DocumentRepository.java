package com.cloudian.backend.repositories;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.models.Document;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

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
}
