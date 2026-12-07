
package com.cloudian.backend.repositories;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.cloudian.backend.commons.enums.CallStatus;
import com.cloudian.backend.models.CallSession;

public interface CallSessionRepository
                extends JpaRepository<CallSession, UUID> {

        Optional<CallSession> findByServer_IdAndStatus(
                        UUID serverId,
                        CallStatus status);

        boolean existsByServer_IdAndStatus(
                        UUID serverId,
                        CallStatus status);

        Optional<CallSession> findByLivekitRoomName(String roomName);

        Optional<CallSession> findByLivekitRoomNameAndStatus(
                        String roomName,
                        CallStatus status);

        @Query("""
                        SELECT c FROM CallSession c
                        JOIN FETCH c.server s
                        WHERE c.status = com.cloudian.backend.commons.enums.CallStatus.ACTIVE
                          AND s.deletedAt IS NULL
                          AND EXISTS (
                              SELECT 1 FROM ServerMembership sm
                              WHERE sm.server = s AND sm.user.id = :userId AND sm.leftAt IS NULL)
                        ORDER BY c.startedAt DESC
                        """)
        List<CallSession> findActiveCallsInUserServers(@Param("userId") UUID userId);
}
