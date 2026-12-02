
package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.models.DocumentSubmission;

import jakarta.persistence.LockModeType;

public interface DocumentSubmissionRepository
                extends JpaRepository<DocumentSubmission, UUID> {

        // ===== PROFILE: My Documents =====

        @Query("""
                        select submission
                        from DocumentSubmission submission
                        where submission.document.id in :documentIds
                        order by submission.submittedAt desc, submission.id desc
                        """)
        List<DocumentSubmission> findLatestAttemptsForDocuments(
                        @Param("documentIds") Collection<UUID> documentIds);

        Optional<DocumentSubmission> findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(
                        UUID documentId);

        // ===== DEV: Document Submission Management =====

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("""
                        select submission
                        from DocumentSubmission submission
                        where submission.id = :id
                        """)
        Optional<DocumentSubmission> findByIdForUpdate(
                        @Param("id") UUID id);

        List<DocumentSubmission> findBySubmittedBy_IdOrderBySubmittedAtDesc(
                        UUID userId);

        List<DocumentSubmission> findByStatusOrderBySubmittedAtDesc(
                        DocumentSubmissionStatus status);

        Optional<DocumentSubmission> findFirstByMedia_IdAndStatus(
                        UUID mediaId,
                        DocumentSubmissionStatus status);

        List<DocumentSubmission> findAllByOrderBySubmittedAtDesc();
}
