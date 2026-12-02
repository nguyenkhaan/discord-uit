
package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.cloudian.backend.models.DocumentCollection;
import com.cloudian.backend.models.ids.DocumentCollectionId;

public interface DocumentCollectionRepository
        extends JpaRepository<DocumentCollection, DocumentCollectionId> {

    // ===== PROFILE: MY DOCUMENTS =====

    @EntityGraph(attributePaths = "collection")
    List<DocumentCollection> findByDocument_IdIn(Collection<UUID> documentIds);

    // ===== DEV: COLLECTION MANAGEMENT =====

    boolean existsByCollection_Id(UUID collectionId);

    long countByCollection_Id(UUID collectionId);

    void deleteByDocument_Id(UUID documentId);
}
