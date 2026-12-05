package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cloudian.backend.models.ReportEvidence;

public interface ReportEvidenceRepository extends JpaRepository<ReportEvidence, UUID> {

    List<ReportEvidence> findByReport_IdInOrderByCapturedAtDesc(Collection<UUID> reportIds);

    Optional<ReportEvidence> findFirstByReport_IdOrderByCapturedAtDesc(UUID reportId);
}
