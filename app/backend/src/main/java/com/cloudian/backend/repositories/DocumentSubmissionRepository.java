package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.DocumentSubmission;

public interface DocumentSubmissionRepository extends JpaRepository<DocumentSubmission, UUID> {

    @Query("""
            select submission
            from DocumentSubmission submission
            where submission.document.id in :documentIds
            order by submission.submittedAt desc, submission.id desc
            """)
    List<DocumentSubmission> findLatestAttemptsForDocuments(
            @Param("documentIds") Collection<UUID> documentIds);

    Optional<DocumentSubmission> findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(UUID documentId);
}
