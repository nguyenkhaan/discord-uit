package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;
import com.cloudian.backend.models.Report;

public interface ReportRepository extends JpaRepository<Report, UUID> {

    interface TargetReportCount {
        ReportTargetType getTargetType();

        UUID getTargetId();

        long getCount();
    }

    boolean existsByReportedBy_IdAndTargetTypeAndTargetIdAndStatusIn(
            UUID reportedByUserId,
            ReportTargetType targetType,
            UUID targetId,
            Collection<ReportStatus> statuses);

    long countByTargetTypeAndTargetId(ReportTargetType targetType, UUID targetId);

    long countByStatusIn(Collection<ReportStatus> statuses);

    @Query("""
            SELECT r
            FROM Report r
            JOIN FETCH r.reportedBy
            WHERE r.status = :status
            ORDER BY r.createdAt DESC, r.id DESC
            """)
    List<Report> findLatestByStatusWithReporter(
            @Param("status") ReportStatus status,
            Pageable pageable);

    @Query("""
            SELECT r.targetType AS targetType, r.targetId AS targetId, COUNT(r.id) AS count
            FROM Report r
            WHERE r.targetId IN :targetIds
            GROUP BY r.targetType, r.targetId
            """)
    List<TargetReportCount> countByTargetIdIn(@Param("targetIds") Collection<UUID> targetIds);

    @Query(
            value = """
                    SELECT r
                    FROM Report r
                    JOIN FETCH r.reportedBy reporter
                    WHERE (:status IS NULL OR r.status = :status)
                      AND (:targetType IS NULL OR r.targetType = :targetType)
                      AND (
                            :query = ''
                            OR LOWER(r.reason) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(r.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(reporter.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(reporter.email, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    ORDER BY r.createdAt DESC, r.id DESC
                    """,
            countQuery = """
                    SELECT COUNT(r.id)
                    FROM Report r
                    JOIN r.reportedBy reporter
                    WHERE (:status IS NULL OR r.status = :status)
                      AND (:targetType IS NULL OR r.targetType = :targetType)
                      AND (
                            :query = ''
                            OR LOWER(r.reason) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(r.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(reporter.fullName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                            OR LOWER(COALESCE(reporter.email, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                      )
                    """)
    Page<Report> searchAdminReports(
            @Param("status") ReportStatus status,
            @Param("targetType") ReportTargetType targetType,
            @Param("query") String query,
            Pageable pageable);
}
