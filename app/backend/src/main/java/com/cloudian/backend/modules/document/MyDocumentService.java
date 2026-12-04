package com.cloudian.backend.modules.document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentCollection;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.modules.document.dto.MyDocumentListRequest;
import com.cloudian.backend.modules.document.dto.MyDocumentPageResponse;
import com.cloudian.backend.modules.document.dto.MyDocumentResponse;
import com.cloudian.backend.modules.document.dto.UpdateMyDocumentRequest;
import com.cloudian.backend.repositories.DocumentCollectionRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MyDocumentService {

        private static final String DOCUMENT_NOT_FOUND = "Document not found.";

        private final DocumentRepository documentRepository;
        private final DocumentSubmissionRepository submissionRepository;
        private final DocumentCollectionRepository documentCollectionRepository;

        @Transactional(readOnly = true)
        public MyDocumentPageResponse listMyDocuments(UUID userId, MyDocumentListRequest request) {
                Pageable pageable = PageRequest.of(
                                request.page(),
                                request.size(),
                                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));

                // Never pass null to a parameter also used by lower(:keyword) in the JPQL
                // query.
                // PostgreSQL may infer a null parameter as bytea, causing lower(bytea) errors.
                String keyword = request.keyword() == null ? "" : request.keyword().trim();

                Page<Document> documentPage = documentRepository.searchOwnedDocuments(
                                userId,
                                keyword,
                                request.status(),
                                DocumentSubmissionStatus.PENDING_PROCESSING,
                                DocumentVisibilityStatus.REMOVED,
                                pageable);

                List<Document> documents = documentPage.getContent();
                Map<UUID, DocumentSubmission> latestSubmissions = loadLatestSubmissions(documents);
                Map<UUID, List<String>> categories = loadCategories(documents);

                List<MyDocumentResponse> responses = documents.stream()
                                .map(document -> toResponse(
                                                document,
                                                latestSubmissions.get(document.getId()),
                                                categories.getOrDefault(document.getId(), List.of())))
                                .toList();

                return new MyDocumentPageResponse(
                                responses,
                                documentPage.getNumber(),
                                documentPage.getSize(),
                                documentPage.getTotalElements(),
                                documentPage.getTotalPages());
        }

        @Transactional
        public MyDocumentResponse updateMyDocument(
                        UUID userId,
                        UUID documentId,
                        UpdateMyDocumentRequest request) {
                Document document = findOwnedDocument(userId, documentId);
                document.setTitle(request.title().trim());
                String description = request.description() == null ? null : request.description().trim();
                document.setDescription(description == null || description.isEmpty() ? null : description);

                Document saved = documentRepository.save(document);
                DocumentSubmission latestSubmission = submissionRepository
                                .findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(documentId)
                                .orElse(null);
                return toResponse(saved, latestSubmission, loadCategories(List.of(saved))
                                .getOrDefault(documentId, List.of()));
        }

        @Transactional
        public void deleteMyDocument(UUID userId, UUID documentId) {
                Document document = findOwnedDocument(userId, documentId);
                document.setVisibilityStatus(DocumentVisibilityStatus.REMOVED);
                document.setRemovedAt(Instant.now());
                document.setRemovedBy(document.getUploadedBy());
                documentRepository.save(document);
        }

        private Document findOwnedDocument(UUID userId, UUID documentId) {
                return documentRepository
                                .findByIdAndUploadedBy_IdAndRemovedAtIsNullAndVisibilityStatusNot(
                                                documentId,
                                                userId,
                                                DocumentVisibilityStatus.REMOVED)
                                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, DOCUMENT_NOT_FOUND));
        }

        private Map<UUID, DocumentSubmission> loadLatestSubmissions(List<Document> documents) {
                if (documents.isEmpty()) {
                        return Map.of();
                }

                List<UUID> documentIds = documents.stream().map(Document::getId).toList();
                Map<UUID, DocumentSubmission> latest = new HashMap<>();
                submissionRepository.findLatestAttemptsForDocuments(documentIds)
                                .forEach(submission -> latest.putIfAbsent(
                                                submission.getDocument().getId(), submission));
                return latest;
        }

        private Map<UUID, List<String>> loadCategories(List<Document> documents) {
                if (documents.isEmpty()) {
                        return Map.of();
                }

                List<UUID> documentIds = documents.stream().map(Document::getId).toList();
                Map<UUID, List<String>> categories = new HashMap<>();
                for (DocumentCollection relation : documentCollectionRepository.findByDocument_IdIn(documentIds)) {
                        UUID documentId = relation.getDocument().getId();
                        categories.computeIfAbsent(documentId, ignored -> new ArrayList<>())
                                        .add(relation.getCollection().getName());
                }
                categories.values().forEach(values -> values.sort(String.CASE_INSENSITIVE_ORDER));
                return categories;
        }

        private MyDocumentResponse toResponse(
                        Document document,
                        DocumentSubmission latestSubmission,
                        List<String> categories) {
                DocumentSubmissionStatus status = latestSubmission == null
                                ? DocumentSubmissionStatus.PENDING_PROCESSING
                                : latestSubmission.getStatus();
                String rejectionReason = status == DocumentSubmissionStatus.REJECTED && latestSubmission != null
                                ? latestSubmission.getRejectionReason()
                                : null;

                return new MyDocumentResponse(
                                document.getId(),
                                document.getTitle(),
                                document.getDescription(),
                                document.getMedia() == null ? null : document.getMedia().getFileName(),
                                categories,
                                document.getCreatedAt(),
                                latestSubmission == null ? document.getCreatedAt() : latestSubmission.getSubmittedAt(),
                                status,
                                rejectionReason);
        }
}
