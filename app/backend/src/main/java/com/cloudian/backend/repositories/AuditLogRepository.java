package com.cloudian.backend.repositories;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cloudian.backend.models.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
}
