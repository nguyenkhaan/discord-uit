package com.cloudian.backend.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.models.ClassificationJob;

public interface ClassificationJobRepository extends JpaRepository<ClassificationJob, String> {

    @Modifying(flushAutomatically = true)
    @Query(value = """
            INSERT INTO public.classification_job (
                classification_run_id, status, attempt, lease_until,
                result_topic, result_payload, created_at, updated_at, completed_at
            ) VALUES (
                :runId, 'CANCELLED', :attempt, NULL,
                NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
            ON CONFLICT (classification_run_id) DO UPDATE
            SET status = 'CANCELLED',
                attempt = GREATEST(classification_job.attempt, EXCLUDED.attempt),
                lease_until = NULL,
                result_topic = NULL,
                result_payload = NULL,
                updated_at = CURRENT_TIMESTAMP,
                completed_at = CURRENT_TIMESTAMP
            """, nativeQuery = true)
    void cancel(@Param("runId") String runId, @Param("attempt") int attempt);
}
