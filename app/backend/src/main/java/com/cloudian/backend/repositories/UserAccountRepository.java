package com.cloudian.backend.repositories;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.models.UserAccount;

public interface UserAccountRepository extends JpaRepository<UserAccount, UUID> {

    /** Email must already be normalized (see EmailUtil.normalize). */
    Optional<UserAccount> findByEmail(String email);

    /** Email must already be normalized (see EmailUtil.normalize). */
    boolean existsByEmail(String email);

    long countBySystemRoleAndAccountStatus(SystemRole systemRole, AccountStatus accountStatus);

    @Query("SELECT u.createdAt FROM UserAccount u WHERE u.createdAt >= :since")
    List<Instant> findCreatedAtSince(@Param("since") Instant since);

    @Query("""
            SELECT u
            FROM UserAccount u
            WHERE (:role IS NULL OR u.systemRole = :role)
              AND (:accountType IS NULL OR u.accountType = :accountType)
              AND (:status IS NULL OR u.accountStatus = :status)
              AND (
                    :query = ''
                    OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                    OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
              )
            ORDER BY u.createdAt DESC, u.id DESC
            """)
    Page<UserAccount> searchAdminAccounts(
            @Param("query") String query,
            @Param("role") SystemRole role,
            @Param("accountType") AccountType accountType,
            @Param("status") AccountStatus status,
            Pageable pageable);
}
