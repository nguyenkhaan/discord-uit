package com.cloudian.backend.repositories;

import java.util.Optional;
import java.util.UUID;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.AgentClassification;

public interface AgentClassificationRepository extends JpaRepository<AgentClassification, UUID> {

    Optional<AgentClassification> findByClassificationRunId(String classificationRunId);

    // Only each submission's latest run is shown; loading every past run made this grow with retries.
    @Query("select distinct a from AgentClassification a left join fetch a.collectionSuggestions s left join fetch s.collection"
            + " where a.documentSubmission.id in :submissionIds"
            + " and a.createdAt = (select max(latest.createdAt) from AgentClassification latest"
            + " where latest.documentSubmission = a.documentSubmission)"
            + " order by a.createdAt desc, a.id desc")
    List<AgentClassification> findLatestSuggestionsForSubmissions(@Param("submissionIds") List<UUID> submissionIds);
}
