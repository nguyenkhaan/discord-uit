package com.cloudian.backend.repositories;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.cloudian.backend.models.Document;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    boolean existsBySlug(String slug);

    long countByRemovedAtIsNull();

    boolean existsBySlugAndIdNot(String slug, UUID documentId);

    java.util.Optional<Document> findBySlug(String slug);

    @Query(value = """
            select d.id
            from public.document d
            join public.document_submission s
              on s.document_id = d.id and s.status = 'APPROVED'
            join public.media m
              on m.id = s.media_id and m.status = 'READY'
            where d.visibility_status = 'PUBLIC'
              and s.id = (
                  select latest.id
                  from public.document_submission latest
                  where latest.document_id = d.id
                  order by latest.submitted_at desc, latest.id desc
                  limit 1
              )
              and (:collectionSlug is null or exists (
                  select 1
                  from public.document_collection dc
                  join public.collection c on c.id = dc.collection_id
                  where dc.document_id = d.id and c.slug = :collectionSlug
              ))
              and (:tagSlug is null or exists (
                  select 1
                  from public.document_tag dt
                  join public.tag t on t.id = dt.tag_id
                  where dt.document_id = d.id and t.slug = :tagSlug
              ))
              and (:query is null or btrim(:query) = ''
                   or to_tsvector('simple', coalesce(d.title, ''))
                      @@ websearch_to_tsquery('simple', :query))
            order by
              case when :sort = 'name' then lower(d.title) end asc,
              case when :sort = 'downloads' then d.download_count end desc,
              d.updated_at desc, d.id
            limit :resultLimit
            """, nativeQuery = true)
    java.util.List<UUID> searchPublicDocumentIds(
            @Param("query") String query,
            @Param("collectionSlug") String collectionSlug,
            @Param("tagSlug") String tagSlug,
            @Param("sort") String sort,
            @Param("resultLimit") int resultLimit);

    default java.util.List<UUID> searchPublicDocumentIds(
            String query,
            String collectionSlug,
            String tagSlug,
            int resultLimit) {
        return searchPublicDocumentIds(query, collectionSlug, tagSlug, "newest", resultLimit);
    }

    @Modifying
    @Query("update Document d set d.downloadCount = d.downloadCount + 1 where d.id = :documentId")
    int incrementDownloadCount(@Param("documentId") UUID documentId);

    interface UploaderDocumentCount {
        UUID getUserId();

        long getDocumentCount();
    }

    @Query("""
            SELECT d.uploadedBy.id AS userId, COUNT(d.id) AS documentCount
            FROM Document d
            WHERE d.uploadedBy.id IN :userIds
              AND d.removedAt IS NULL
            GROUP BY d.uploadedBy.id
            """)
    List<UploaderDocumentCount> countDocumentsByUploaderIds(@Param("userIds") Collection<UUID> userIds);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select document from Document document where document.id = :documentId")
    java.util.Optional<Document> findByIdForUpdate(@Param("documentId") UUID documentId);
}
