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

    @Query("select distinct a from AgentClassification a left join fetch a.collectionSuggestions s left join fetch s.collection where a.documentSubmission.id in :submissionIds order by a.createdAt desc, a.id desc")
    List<AgentClassification> findLatestSuggestionsForSubmissions(@Param("submissionIds") List<UUID> submissionIds);
}
