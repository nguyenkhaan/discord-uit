package com.cloudian.backend.repositories;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.models.Server;

import jakarta.persistence.LockModeType;

public interface ServerRepository
        extends JpaRepository<Server, UUID> {

    Optional<Server> findByIdAndDeletedAtIsNull(UUID serverId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Server s WHERE s.id = :serverId AND s.deletedAt IS NULL")
    Optional<Server> findByIdAndDeletedAtIsNullForUpdate(@Param("serverId") UUID serverId);

    long countByDeletedAtIsNull();

    @Query(
            value = """
                    SELECT s
                    FROM Server s
                    JOIN FETCH s.createdBy owner
                    WHERE s.deletedAt IS NULL
                      AND (:status IS NULL OR s.status = :status)
                      AND (
                            :query = ''
                            OR LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(owner.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    """,
            countQuery = """
                    SELECT COUNT(s.id)
                    FROM Server s
                    JOIN s.createdBy owner
                    WHERE s.deletedAt IS NULL
                      AND (:status IS NULL OR s.status = :status)
                      AND (
                            :query = ''
                            OR LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(owner.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    """)
    Page<Server> searchAdminServers(
            @Param("query") String query,
            @Param("status") ServerStatus status,
            Pageable pageable);

    @Query(
            value = """
                    SELECT s
                    FROM Server s
                    JOIN FETCH s.createdBy owner
                    WHERE s.deletedAt IS NULL
                      AND (:status IS NULL OR s.status = :status)
                      AND (
                            :query = ''
                            OR LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(owner.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    ORDER BY (
                        SELECT COUNT(m.id) FROM ServerMembership m
                        WHERE m.server = s AND m.leftAt IS NULL
                    ) DESC, s.createdAt DESC, s.id DESC
                    """,
            countQuery = """
                    SELECT COUNT(s.id)
                    FROM Server s
                    JOIN s.createdBy owner
                    WHERE s.deletedAt IS NULL
                      AND (:status IS NULL OR s.status = :status)
                      AND (
                            :query = ''
                            OR LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(owner.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    """)
    Page<Server> searchAdminServersOrderByMembers(
            @Param("query") String query,
            @Param("status") ServerStatus status,
            Pageable pageable);
}
