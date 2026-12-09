package com.cloudian.backend.repositories;

import java.util.UUID;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import jakarta.persistence.LockModeType;

public interface DocumentSubmissionRepository extends JpaRepository<DocumentSubmission, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select submission from DocumentSubmission submission where submission.id = :id")
    Optional<DocumentSubmission> findByIdForUpdate(@Param("id") UUID id);

    List<DocumentSubmission> findBySubmittedBy_IdOrderBySubmittedAtDesc(UUID userId);

    List<DocumentSubmission> findByStatusOrderBySubmittedAtDesc(DocumentSubmissionStatus status);

    java.util.Optional<DocumentSubmission> findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(UUID documentId);

    Optional<DocumentSubmission> findFirstByMedia_IdAndStatus(
            UUID mediaId,
            DocumentSubmissionStatus status);

    /**
     * Admin list filter. scope is ANY, ACTIVE (not removed) or REMOVED; empty strings disable a filter.
     * Shared by the page and count queries so both always agree.
     */
    String ADMIN_SUBMISSION_FILTER = """
            FROM DocumentSubmission s
            JOIN s.document d
            LEFT JOIN s.submittedBy u
            WHERE (:status IS NULL OR s.status = :status)
              AND (
                    :scope = 'ANY'
                    OR (:scope = 'REMOVED' AND d.visibilityStatus = com.cloudian.backend.commons.enums.DocumentVisibilityStatus.REMOVED)
                    OR (:scope = 'ACTIVE' AND d.visibilityStatus <> com.cloudian.backend.commons.enums.DocumentVisibilityStatus.REMOVED)
              )
              AND (
                    :query = ''
                    OR LOWER(d.title) LIKE LOWER(CONCAT('%', :query, '%'))
                    OR LOWER(s.submissionSlug) LIKE LOWER(CONCAT('%', :query, '%'))
                    OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
              )
              AND (:collection = '' OR EXISTS (
                    SELECT 1 FROM DocumentCollection dc WHERE dc.document = d AND dc.collection.slug = :collection))
              AND (:tag = '' OR EXISTS (
                    SELECT 1 FROM DocumentTag dt WHERE dt.document = d AND dt.tag.slug = :tag))
            """;

    // Each row becomes a DTO; fetch its to-one links up front instead of one query per row.
    @EntityGraph(attributePaths = {"document", "media", "submittedBy"})
    @Query(value = "SELECT s " + ADMIN_SUBMISSION_FILTER, countQuery = "SELECT COUNT(s) " + ADMIN_SUBMISSION_FILTER)
    Page<DocumentSubmission> searchAdminSubmissions(
            @Param("status") DocumentSubmissionStatus status,
            @Param("scope") String scope,
            @Param("query") String query,
            @Param("collection") String collection,
            @Param("tag") String tag,
            Pageable pageable);

    long countByDocument_VisibilityStatus(DocumentVisibilityStatus visibilityStatus);

    @Query("""
            SELECT s.status AS status, COUNT(s) AS total
            FROM DocumentSubmission s
            WHERE s.document.visibilityStatus <> :excluded
            GROUP BY s.status
            """)
    List<StatusCount> countByStatusExcludingVisibility(@Param("excluded") DocumentVisibilityStatus excluded);

    /** Only ids: the review queue needs order and neighbours, not whole rows. */
    @Query("""
            SELECT s.id
            FROM DocumentSubmission s
            WHERE s.status = com.cloudian.backend.commons.enums.DocumentSubmissionStatus.PENDING_REVIEW
              AND s.document.visibilityStatus <> :excluded
            ORDER BY s.submittedAt DESC, s.id DESC
            """)
    List<UUID> findReviewQueueIds(@Param("excluded") DocumentVisibilityStatus excluded);

    interface StatusCount {
        DocumentSubmissionStatus getStatus();

        long getTotal();
    }

    long countByStatusAndDocument_RemovedAtIsNull(DocumentSubmissionStatus status);
}
