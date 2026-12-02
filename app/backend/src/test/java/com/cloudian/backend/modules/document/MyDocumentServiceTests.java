package com.cloudian.backend.modules.document;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Collection;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentCollection;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.document.dto.MyDocumentListRequest;
import com.cloudian.backend.modules.document.dto.UpdateMyDocumentRequest;
import com.cloudian.backend.repositories.DocumentCollectionRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;

class MyDocumentServiceTests {

        private DocumentRepository documentRepository;
        private DocumentSubmissionRepository submissionRepository;
        private DocumentCollectionRepository documentCollectionRepository;
        private MyDocumentService service;

        @BeforeEach
        void setUp() {
                documentRepository = mock(DocumentRepository.class);
                submissionRepository = mock(DocumentSubmissionRepository.class);
                documentCollectionRepository = mock(DocumentCollectionRepository.class);
                service = new MyDocumentService(
                                documentRepository,
                                submissionRepository,
                                documentCollectionRepository);
        }

        @Test
        void listsOnlyDocumentsReturnedForAuthenticatedOwnerAndMapsLatestSubmissionAndCategory() {
                UUID ownerId = UUID.randomUUID();
                Document document = document(ownerId);
                DocumentSubmission latestSubmission = submission(document, DocumentSubmissionStatus.REJECTED);
                Collection collection = new Collection();
                collection.setName("Tài liệu tham khảo");
                DocumentCollection relation = new DocumentCollection();
                relation.setDocument(document);
                relation.setCollection(collection);

                when(documentRepository.searchOwnedDocuments(
                                any(UUID.class), any(), any(), any(), any(), any(Pageable.class)))
                                .thenReturn(new PageImpl<>(List.of(document), PageRequest.of(0, 5), 1));
                when(submissionRepository.findLatestAttemptsForDocuments(List.of(document.getId())))
                                .thenReturn(List.of(latestSubmission));
                when(documentCollectionRepository.findByDocument_IdIn(List.of(document.getId())))
                                .thenReturn(List.of(relation));

                var response = service.listMyDocuments(ownerId, new MyDocumentListRequest(0, 5, null, null));

                assertThat(response.totalElements()).isEqualTo(1);
                assertThat(response.documents()).hasSize(1);
                var documentResponse = response.documents().get(0);

                assertThat(documentResponse.status())
                                .isEqualTo(DocumentSubmissionStatus.REJECTED);

                assertThat(documentResponse.rejectionReason())
                                .isEqualTo("Please add citation information.");

                assertThat(documentResponse.categories())
                                .containsExactly("Tài liệu tham khảo");
                verify(documentRepository).searchOwnedDocuments(
                                org.mockito.ArgumentMatchers.eq(ownerId),
                                org.mockito.ArgumentMatchers.isNull(),
                                org.mockito.ArgumentMatchers.isNull(),
                                org.mockito.ArgumentMatchers.eq(DocumentSubmissionStatus.PENDING_PROCESSING),
                                org.mockito.ArgumentMatchers.eq(DocumentVisibilityStatus.REMOVED),
                                any(Pageable.class));
        }

        @Test
        void updatesOnlyTitleAndDescriptionOfOwnedDocument() {
                UUID ownerId = UUID.randomUUID();
                Document document = document(ownerId);
                when(documentRepository
                                .findByIdAndUploadedBy_IdAndRemovedAtIsNullAndVisibilityStatusNot(
                                                document.getId(), ownerId, DocumentVisibilityStatus.REMOVED))
                                .thenReturn(Optional.of(document));
                when(documentRepository.save(document)).thenReturn(document);
                when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(document.getId()))
                                .thenReturn(Optional.empty());
                when(documentCollectionRepository.findByDocument_IdIn(List.of(document.getId())))
                                .thenReturn(List.of());

                var response = service.updateMyDocument(
                                ownerId,
                                document.getId(),
                                new UpdateMyDocumentRequest("  New title  ", "  Updated description  "));

                assertThat(document.getTitle()).isEqualTo("New title");
                assertThat(document.getDescription()).isEqualTo("Updated description");
                assertThat(response.title()).isEqualTo("New title");
        }

        @Test
        void hidesDocumentsOwnedByAnotherUser() {
                UUID ownerId = UUID.randomUUID();
                UUID otherDocumentId = UUID.randomUUID();
                when(documentRepository
                                .findByIdAndUploadedBy_IdAndRemovedAtIsNullAndVisibilityStatusNot(
                                                otherDocumentId, ownerId, DocumentVisibilityStatus.REMOVED))
                                .thenReturn(Optional.empty());

                assertThatThrownBy(() -> service.updateMyDocument(
                                ownerId,
                                otherDocumentId,
                                new UpdateMyDocumentRequest("Attempted update", null)))
                                .isInstanceOfSatisfying(ApiException.class,
                                                exception -> assertThat(exception.getStatus())
                                                                .isEqualTo(HttpStatus.NOT_FOUND));
        }

        @Test
        void softDeletesOwnedDocumentAndMarksItRemoved() {
                UUID ownerId = UUID.randomUUID();
                Document document = document(ownerId);
                when(documentRepository
                                .findByIdAndUploadedBy_IdAndRemovedAtIsNullAndVisibilityStatusNot(
                                                document.getId(), ownerId, DocumentVisibilityStatus.REMOVED))
                                .thenReturn(Optional.of(document));

                service.deleteMyDocument(ownerId, document.getId());

                assertThat(document.getVisibilityStatus()).isEqualTo(DocumentVisibilityStatus.REMOVED);
                assertThat(document.getRemovedAt()).isNotNull();
                assertThat(document.getRemovedBy()).isSameAs(document.getUploadedBy());
                verify(documentRepository).save(document);
        }

        private static Document document(UUID ownerId) {
                UserAccount owner = new UserAccount();
                owner.setId(ownerId);
                owner.setEmail("owner@example.com");
                owner.setFullName("Document Owner");

                Media media = new Media();
                media.setFileName("database-notes.pdf");

                Document document = new Document();
                document.setId(UUID.randomUUID());
                document.setUploadedBy(owner);
                document.setMedia(media);
                document.setTitle("Database Notes");
                document.setDescription("Original description");
                document.setSlug("database-notes");
                document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
                document.setCreatedAt(Instant.parse("2026-11-20T10:00:00Z"));
                return document;
        }

        private static DocumentSubmission submission(
                        Document document,
                        DocumentSubmissionStatus status) {
                DocumentSubmission submission = new DocumentSubmission();
                submission.setId(UUID.randomUUID());
                submission.setDocument(document);
                submission.setSubmittedAt(Instant.parse("2026-11-21T10:00:00Z"));
                submission.setStatus(status);
                submission.setRejectionReason("Please add complete citation information.");
                return submission;
        }
}
