package com.cloudian.backend.modules.document;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.UUID;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.Collection;
import com.cloudian.backend.modules.document.dto.DocumentSubmissionResponse;
import com.cloudian.backend.modules.document.dto.DocumentAdminUpdateRequest;
import com.cloudian.backend.modules.document.dto.DocumentAdminStatus;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentCollection;
import com.cloudian.backend.models.AgentClassification;
import com.cloudian.backend.models.AgentClassificationCollection;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.DocumentTag;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.models.Tag;
import com.cloudian.backend.models.ids.DocumentCollectionId;
import com.cloudian.backend.modules.document.dto.DocumentTaxonomyUpdateRequest;
import com.cloudian.backend.repositories.CollectionRepository;
import com.cloudian.backend.repositories.DocumentCollectionRepository;
import com.cloudian.backend.repositories.DocumentTagRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.TagRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.services.StorageService.StorageObjectMetadata;
import com.cloudian.backend.modules.document.dto.DocumentUploadResponse;
import com.cloudian.backend.modules.document.dto.DocumentReviewRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitRequest;
import com.cloudian.backend.modules.document.dto.UploadDocumentRequest;
import com.cloudian.backend.modules.document.messaging.ClassificationEventWriter;
import com.cloudian.backend.modules.notification.NotificationService;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.AgentClassificationRepository;

@ExtendWith(MockitoExtension.class)
class DocumentServiceTest {

    private static final UUID USER_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID MEDIA_ID = UUID.fromString("00000000-0000-0000-0000-000000009001");
    private static final UUID DOCUMENT_ID = UUID.fromString("00000000-0000-0000-0000-000000009002");
    private static final UUID SUBMISSION_ID = UUID.fromString("00000000-0000-0000-0000-000000009003");
    private static final UUID COLLECTION_ONE_ID = UUID.fromString("00000000-0000-0000-0000-000000009101");
    private static final UUID COLLECTION_TWO_ID = UUID.fromString("00000000-0000-0000-0000-000000009102");
    private static final UUID TAG_ONE_ID = UUID.fromString("00000000-0000-0000-0000-000000009103");
    private static final UUID TAG_TWO_ID = UUID.fromString("00000000-0000-0000-0000-000000009104");

    @Mock
    private StorageService storageService;

    @Mock
    private MediaRepository mediaRepository;

    @Mock
    private DocumentRepository documentRepository;

    @Mock
    private CollectionRepository collectionRepository;

    @Mock
    private DocumentCollectionRepository documentCollectionRepository;

    @Mock
    private DocumentSubmissionRepository submissionRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private TagRepository tagRepository;

    @Mock
    private DocumentTagRepository documentTagRepository;

    @Mock
    private ClassificationEventWriter classificationEventWriter;

    @Mock
    private NotificationService notificationService;

    @Mock
    private AuditLogRepository auditLogRepository;

    @Mock
    private AgentClassificationRepository agentClassificationRepository;

    @Test
    void adminListUsesLatestAiSuggestionsInsteadOfAssignedCollections() {
        Document document = new Document();
        document.setId(DOCUMENT_ID);
        Media media = new Media();
        DocumentSubmission submission = new DocumentSubmission();
        submission.setId(SUBMISSION_ID);
        submission.setDocument(document);
        submission.setMedia(media);
        DocumentSubmission pending = new DocumentSubmission();
        pending.setId(UUID.randomUUID());
        pending.setDocument(document);
        pending.setMedia(media);
        AgentClassification classification = new AgentClassification();
        classification.setDocumentSubmission(submission);
        Collection suggestion = new Collection();
        suggestion.setName("AI suggested");
        AgentClassificationCollection link = new AgentClassificationCollection();
        link.setCollection(suggestion);
        classification.getCollectionSuggestions().add(link);
        AgentClassification older = new AgentClassification();
        older.setDocumentSubmission(submission);
        Collection oldSuggestion = new Collection();
        oldSuggestion.setName("Old suggestion");
        AgentClassificationCollection oldLink = new AgentClassificationCollection();
        oldLink.setCollection(oldSuggestion);
        older.getCollectionSuggestions().add(oldLink);
        when(submissionRepository.searchAdminSubmissions(any(), any(), any(), any(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(submission, pending), PageRequest.of(0, 8), 2));
        when(agentClassificationRepository.findLatestSuggestionsForSubmissions(List.of(SUBMISSION_ID, pending.getId())))
                .thenReturn(List.of(classification, older));

        var page = service().listAdminSubmissions("ALL", "", "", "", "newest", 0, 8);
        var responses = page.items();
        var response = responses.get(0);

        assertThat(response.aiSuggestedCollectionNames()).containsExactly("AI suggested");
        assertThat(response.collectionSlugs()).isEmpty();
        assertThat(responses.get(1).aiSuggestedCollectionNames()).isEmpty();
    }


    @Test
    void adminListMapsTabsToRepositoryFiltersAndClampsPaging() {
        when(submissionRepository.searchAdminSubmissions(any(), any(), any(), any(), any(), any()))
                .thenReturn(Page.empty());
        DocumentService service = service();

        service.listAdminSubmissions("REMOVED", "  đề thi ", "math", "", "oldest", -3, 500);
        service.listAdminSubmissions("PENDING_REVIEW", "", "", "final", "newest", 2, 8);

        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        verify(submissionRepository).searchAdminSubmissions(
                eq(null), eq("REMOVED"), eq("đề thi"), eq("math"), eq(""), pageable.capture());
        assertThat(pageable.getValue().getPageNumber()).isZero();
        assertThat(pageable.getValue().getPageSize()).isEqualTo(100);
        assertThat(pageable.getValue().getSort().getOrderFor("submittedAt").isAscending()).isTrue();
        verify(submissionRepository).searchAdminSubmissions(
                eq(DocumentSubmissionStatus.PENDING_REVIEW), eq("ACTIVE"), eq(""), eq(""), eq("final"),
                eq(PageRequest.of(2, 8, Sort.by(Sort.Direction.DESC, "submittedAt", "id"))));
    }

    @Test
    void adminListRejectsUnknownTab() {
        assertThatThrownBy(() -> service().listAdminSubmissions("DELETED", "", "", "", "newest", 0, 8))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void adminStatusCountsSplitRemovedDocumentsFromReviewStatuses() {
        when(submissionRepository.count()).thenReturn(9L);
        when(submissionRepository.countByDocument_VisibilityStatus(DocumentVisibilityStatus.REMOVED)).thenReturn(2L);
        when(submissionRepository.countByStatusExcludingVisibility(DocumentVisibilityStatus.REMOVED)).thenReturn(List.of(
                statusCount(DocumentSubmissionStatus.PENDING_REVIEW, 4),
                statusCount(DocumentSubmissionStatus.APPROVED, 3)));

        var counts = service().adminSubmissionStatusCounts();

        assertThat(counts.all()).isEqualTo(9);
        assertThat(counts.pendingProcessing()).isZero();
        assertThat(counts.pendingReview()).isEqualTo(4);
        assertThat(counts.approved()).isEqualTo(3);
        assertThat(counts.rejected()).isZero();
        assertThat(counts.removed()).isEqualTo(2);
    }

    @Test
    void adminSubmissionFallsBackToLatestSubmissionOfDocument() {
        Document document = new Document();
        document.setId(DOCUMENT_ID);
        document.setTitle("Public title");
        DocumentSubmission submission = new DocumentSubmission();
        submission.setId(SUBMISSION_ID);
        submission.setDocument(document);
        submission.setMedia(new Media());
        when(submissionRepository.findById(DOCUMENT_ID)).thenReturn(Optional.empty());
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(DOCUMENT_ID))
                .thenReturn(Optional.of(submission));
        when(agentClassificationRepository.findLatestSuggestionsForSubmissions(List.of(SUBMISSION_ID)))
                .thenReturn(List.of());

        var response = service().getAdminSubmission(DOCUMENT_ID);

        assertThat(response.submissionId()).isEqualTo(SUBMISSION_ID);
        assertThat(response.title()).isEqualTo("Public title");
    }

    @Test
    void adminSubmissionIsNotFoundForUnknownId() {
        UUID unknown = UUID.randomUUID();
        when(submissionRepository.findById(unknown)).thenReturn(Optional.empty());
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(unknown))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service().getAdminSubmission(unknown))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void reviewQueueReportsPositionAndNeighbours() {
        UUID first = UUID.randomUUID();
        UUID third = UUID.randomUUID();
        when(submissionRepository.findReviewQueueIds(DocumentVisibilityStatus.REMOVED))
                .thenReturn(List.of(first, SUBMISSION_ID, third));

        var queue = service().adminReviewQueue(SUBMISSION_ID);

        assertThat(queue.position()).isEqualTo(2);
        assertThat(queue.total()).isEqualTo(3);
        assertThat(queue.previousSubmissionId()).isEqualTo(first);
        assertThat(queue.nextSubmissionId()).isEqualTo(third);
    }

    @Test
    void reviewQueuePointsToFirstPendingWhenSubmissionIsNotQueued() {
        UUID first = UUID.randomUUID();
        when(submissionRepository.findReviewQueueIds(DocumentVisibilityStatus.REMOVED)).thenReturn(List.of(first));

        var queue = service().adminReviewQueue(SUBMISSION_ID);

        assertThat(queue.position()).isNull();
        assertThat(queue.total()).isEqualTo(1);
        assertThat(queue.previousSubmissionId()).isNull();
        assertThat(queue.nextSubmissionId()).isEqualTo(first);
    }

    private static DocumentSubmissionRepository.StatusCount statusCount(DocumentSubmissionStatus status, long total) {
        return new DocumentSubmissionRepository.StatusCount() {
            @Override
            public DocumentSubmissionStatus getStatus() {
                return status;
            }

            @Override
            public long getTotal() {
                return total;
            }
        };
    }

    @Test
    void rejectsUnsupportedExtensionBeforeStorageOrDatabase() {
        DocumentService service = service();
        UploadDocumentRequest request = new UploadDocumentRequest(
                "Unsupported document",
                null,
                null,
                new MockMultipartFile("file", "malware.exe", "application/octet-stream", new byte[] {1}));

        assertThatThrownBy(() -> service.upload(USER_ID, request))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("allowed");

        verifyNoInteractions(storageService, mediaRepository, documentRepository,
                submissionRepository, userAccountRepository);
    }

    @Test
    void uploadsFileAndCreatesPendingDocumentRecordsWithoutClassification() {
        when(userAccountRepository.getReferenceById(USER_ID)).thenReturn(null);
        when(mediaRepository.saveAndFlush(any(Media.class))).thenAnswer(invocation -> {
            Media media = invocation.getArgument(0);
            media.setId(MEDIA_ID);
            return media;
        });
        when(documentRepository.saveAndFlush(any(Document.class))).thenAnswer(invocation -> {
            Document document = invocation.getArgument(0);
            document.setId(DOCUMENT_ID);
            return document;
        });
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class))).thenAnswer(invocation -> {
            DocumentSubmission submission = invocation.getArgument(0);
            submission.setId(SUBMISSION_ID);
            return submission;
        });

        DocumentUploadResponse response = service().upload(
                USER_ID,
                new UploadDocumentRequest(
                        "My document",
                        "Document description",
                        null,
                        new MockMultipartFile(
                                "file",
                                "course.PDF",
                                "application/octet-stream",
                                "content".getBytes())));

        assertThat(response.documentId()).isEqualTo(DOCUMENT_ID);
        assertThat(response.submissionId()).isEqualTo(SUBMISSION_ID);
        assertThat(response.mediaId()).isEqualTo(MEDIA_ID);
        assertThat(response.sizeBytes()).isEqualTo(7);
        assertThat(response.slug()).matches("my-document-[a-f0-9]{10}");
        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);
        assertThat(response.mediaStatus()).isEqualTo(MediaStatus.QUARANTINED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.HIDDEN);

        ArgumentCaptor<Media> media = ArgumentCaptor.forClass(Media.class);
        ArgumentCaptor<Document> document = ArgumentCaptor.forClass(Document.class);
        ArgumentCaptor<DocumentSubmission> submission = ArgumentCaptor.forClass(DocumentSubmission.class);
        verify(mediaRepository).saveAndFlush(media.capture());
        verify(documentRepository).saveAndFlush(document.capture());
        verify(submissionRepository).saveAndFlush(submission.capture());

        assertThat(media.getValue().getFileName()).isEqualTo("course.PDF");
        assertThat(media.getValue().getMimeType()).isEqualTo("application/pdf");
        assertThat(media.getValue().getSizeBytes()).isEqualTo(7);
        assertThat(media.getValue().getStatus()).isEqualTo(MediaStatus.QUARANTINED);
        assertThat(document.getValue().getTitle()).isEqualTo("My document");
        assertThat(document.getValue().getDescription()).isEqualTo("Document description");
        assertThat(document.getValue().getVisibilityStatus()).isEqualTo(DocumentVisibilityStatus.HIDDEN);
        assertThat(submission.getValue().getStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);

        verify(storageService).upload(any(), any(), any(Long.class), any());
    }

    @Test
    void deletesMinioObjectWhenDatabasePersistenceFails() {
        when(userAccountRepository.getReferenceById(USER_ID)).thenReturn(null);
        when(mediaRepository.saveAndFlush(any(Media.class)))
                .thenThrow(new IllegalStateException("database failure"));
        TransactionSynchronizationManager.initSynchronization();

        try {
            assertThatThrownBy(() -> service().upload(
                    USER_ID,
                    new UploadDocumentRequest(
                            "My document",
                            null,
                            null,
                            new MockMultipartFile(
                                    "file",
                                    "course.pdf",
                                    "application/pdf",
                                    "content".getBytes()))))
                    .isInstanceOf(IllegalStateException.class);

            TransactionSynchronizationManager.getSynchronizations()
                    .forEach(synchronization ->
                            synchronization.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK));
            verify(storageService).delete(any());
        } finally {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void rejectsDuplicateManualSlugBeforeUploading() {
        when(documentRepository.existsBySlug("existing-document")).thenReturn(true);

        assertThatThrownBy(() -> service().upload(
                USER_ID,
                new UploadDocumentRequest(
                        "My document",
                        null,
                        "existing-document",
                        new MockMultipartFile(
                                "file",
                                "course.pdf",
                                "application/pdf",
                                "content".getBytes()))))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("already exists");

        verify(documentRepository).existsBySlug("existing-document");
        verifyNoInteractions(storageService, mediaRepository, submissionRepository, userAccountRepository);
    }

    @Test
    void initializesDirectUploadWithoutUploadingTheFile() {
        when(userAccountRepository.getReferenceById(USER_ID)).thenReturn(null);
        when(mediaRepository.saveAndFlush(any(Media.class))).thenAnswer(invocation -> {
            Media media = invocation.getArgument(0);
            media.setId(MEDIA_ID);
            return media;
        });
        when(documentRepository.saveAndFlush(any(Document.class))).thenAnswer(invocation -> {
            Document document = invocation.getArgument(0);
            document.setId(DOCUMENT_ID);
            return document;
        });
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class))).thenAnswer(invocation -> {
            DocumentSubmission submission = invocation.getArgument(0);
            submission.setId(SUBMISSION_ID);
            return submission;
        });
        when(storageService.presignedPutUrl(any(), any())).thenReturn("http://minio/upload");

        var response = service().initUpload(USER_ID, new DocumentUploadInitRequest(
                "My document", "Description", null, "course.pdf", "application/pdf", 7L, List.of()));

        assertThat(response.uploadUrl()).isEqualTo("http://minio/upload");
        assertThat(response.submissionId()).isEqualTo(SUBMISSION_ID);
        assertThat(response.mediaStatus()).isEqualTo(MediaStatus.QUARANTINED);
        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);
        verify(storageService).presignedPutUrl(any(), any());
        verify(storageService, org.mockito.Mockito.never()).upload(any(), any(), any(Long.class), any());
    }

    @Test
    void completesUploadOnlyWhenMinioObjectMatchesDeclaredMetadata() {
        Media media = new Media();
        media.setId(MEDIA_ID);
        media.setObjectKey("documents/object.pdf");
        media.setFileName("course.pdf");
        media.setMimeType("application/pdf");
        media.setSizeBytes(7);
        media.setStatus(MediaStatus.QUARANTINED);

        Document document = new Document();
        document.setId(DOCUMENT_ID);
        document.setMedia(media);
        document.setVisibilityStatus(DocumentVisibilityStatus.HIDDEN);
        document.setTitle("My document");
        document.setSlug("my-document");

        DocumentSubmission submission = new DocumentSubmission();
        submission.setId(SUBMISSION_ID);
        submission.setDocument(document);
        submission.setMedia(media);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        submission.setSubmittedAt(java.time.Instant.now());

        when(submissionRepository.findById(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/object.pdf"))
                .thenReturn(new StorageObjectMetadata(7L, "application/pdf", "etag", new byte[] {'%', 'P', 'D', 'F', '-'}));
        when(mediaRepository.transitionIfStatus(
                org.mockito.ArgumentMatchers.eq(MEDIA_ID),
                org.mockito.ArgumentMatchers.eq(MediaStatus.QUARANTINED),
                org.mockito.ArgumentMatchers.eq(MediaStatus.SCANNING),
                org.mockito.ArgumentMatchers.eq("etag")))
                .thenReturn(1);
        when(mediaRepository.saveAndFlush(any(Media.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DocumentUploadResponse response = service().completeUpload(USER_ID, SUBMISSION_ID);

        assertThat(response.mediaStatus()).isEqualTo(MediaStatus.SCANNING);
        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.HIDDEN);
        verify(classificationEventWriter, org.mockito.Mockito.never()).enqueue(any(DocumentSubmission.class));
    }

    @Test
    void enqueuesReadyMediaOnRepeatedCompletionWithoutCreatingASecondRunHere() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        when(submissionRepository.findById(SUBMISSION_ID)).thenReturn(Optional.of(submission));

        service().completeUpload(USER_ID, SUBMISSION_ID);
        DocumentUploadResponse duplicateResponse = service().completeUpload(USER_ID, SUBMISSION_ID);

        assertThat(duplicateResponse.mediaStatus()).isEqualTo(MediaStatus.READY);
        assertThat(duplicateResponse.submissionStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);
        verify(classificationEventWriter, org.mockito.Mockito.times(2)).enqueue(submission);
        verifyNoInteractions(storageService);
    }

    @Test
    void rejectsCompletionWhenMediaWasRejectedByScanning() {
        Document document = pendingDocument();
        document.getMedia().setStatus(MediaStatus.REJECTED);
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        when(submissionRepository.findById(SUBMISSION_ID)).thenReturn(Optional.of(submission));

        assertThatThrownBy(() -> service().completeUpload(USER_ID, SUBMISSION_ID))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("scan");

        verifyNoInteractions(storageService, classificationEventWriter);
    }

    @Test
    void rejectsCompletionWhenStorageMetadataDoesNotMatchDeclaration() {
        Document document = pendingDocument();
        document.getMedia().setStatus(MediaStatus.QUARANTINED);
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        when(submissionRepository.findById(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/object.pdf"))
                .thenReturn(new StorageObjectMetadata(8L, "application/pdf", "etag", new byte[] {'%', 'P', 'D', 'F', '-'}));

        assertThatThrownBy(() -> service().completeUpload(USER_ID, SUBMISSION_ID))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("size");

        verify(mediaRepository, org.mockito.Mockito.never()).saveAndFlush(any(Media.class));
        verify(submissionRepository, org.mockito.Mockito.never()).saveAndFlush(any(DocumentSubmission.class));
    }

    @Test
    void reportsTemporaryStorageFailureAsRetryableAndKeepsUploadQuarantined() {
        Document document = pendingDocument();
        document.getMedia().setStatus(MediaStatus.QUARANTINED);
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        when(submissionRepository.findById(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/object.pdf"))
                .thenThrow(new StorageException("MinIO is unavailable"));

        assertThatThrownBy(() -> service().completeUpload(USER_ID, SUBMISSION_ID))
                .isInstanceOf(ApiException.class)
                .satisfies(exception -> assertThat(((ApiException) exception).getStatus())
                        .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));

        assertThat(document.getMedia().getStatus()).isEqualTo(MediaStatus.QUARANTINED);
        verify(mediaRepository, org.mockito.Mockito.never()).saveAndFlush(any(Media.class));
        verify(classificationEventWriter, org.mockito.Mockito.never()).enqueue(any(DocumentSubmission.class));
    }

    @Test
    void approvesPendingSubmissionAndPublishesDocument() {
        Document document = pendingDocument();
        document.getDocumentCollections().add(documentCollection(document, collection("course", COLLECTION_ONE_ID)));
        DocumentSubmission submission = pendingSubmission(document);
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(userAccountRepository.getReferenceById(USER_ID)).thenReturn(null);
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(documentRepository.saveAndFlush(any(Document.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DocumentUploadResponse response = service().review(USER_ID, SUBMISSION_ID,
                new DocumentReviewRequest(com.cloudian.backend.modules.document.dto.DocumentReviewDecision.APPROVED, null));

        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.APPROVED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.PUBLIC);
    }

    @Test
    void rejectsPendingSubmissionAndKeepsDocumentHidden() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(userAccountRepository.getReferenceById(USER_ID)).thenReturn(null);
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(documentRepository.saveAndFlush(any(Document.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DocumentUploadResponse response = service().review(USER_ID, SUBMISSION_ID,
                new DocumentReviewRequest(com.cloudian.backend.modules.document.dto.DocumentReviewDecision.REJECTED, "Không đúng nội dung"));

        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.REJECTED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.HIDDEN);
    }

    @Test
    void canRejectAnAlreadyApprovedSubmissionAndNotifiesOwner() {
        Document document = pendingDocument();
        document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.APPROVED);
        UserAccount owner = new UserAccount();
        submission.setSubmittedBy(owner);
        stubStatusChange(document, submission);

        DocumentSubmissionResponse response = service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.REJECTED, "  Nội dung trùng lặp  "));

        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.REJECTED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.HIDDEN);
        assertThat(response.rejectionReason()).isEqualTo("Nội dung trùng lặp");
        assertThat(submission.getPurgeAt()).isNotNull();
        verify(notificationService).createDocumentStatusChangedNotification(
                any(), org.mockito.ArgumentMatchers.eq(owner), org.mockito.ArgumentMatchers.eq(SUBMISSION_ID),
                org.mockito.ArgumentMatchers.eq("My document"),
                org.mockito.ArgumentMatchers.eq("Đã duyệt và công khai"),
                org.mockito.ArgumentMatchers.eq("Bị từ chối"),
                org.mockito.ArgumentMatchers.eq(true),
                org.mockito.ArgumentMatchers.eq("Nội dung trùng lặp"));
    }

    @Test
    void canApproveAnAlreadyRejectedSubmissionAndClearsRejection() {
        Document document = pendingDocument();
        document.getDocumentCollections().add(documentCollection(document, collection("course", COLLECTION_ONE_ID)));
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.REJECTED);
        submission.setRejectionReason("Cần bổ sung thông tin");
        submission.setPurgeAt(java.time.Instant.now());
        stubStatusChange(document, submission);

        DocumentSubmissionResponse response = service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.APPROVED, "Đã bổ sung đủ"));

        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.APPROVED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.PUBLIC);
        assertThat(response.rejectionReason()).isNull();
        assertThat(submission.getPurgeAt()).isNull();
    }

    @Test
    void removesDocumentFromLibraryAndRestoresItOnApproval() {
        Document document = pendingDocument();
        document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
        document.getDocumentCollections().add(documentCollection(document, collection("course", COLLECTION_ONE_ID)));
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.APPROVED);
        stubStatusChange(document, submission);

        DocumentSubmissionResponse removed = service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.REMOVED, "Vi phạm bản quyền"));

        assertThat(removed.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.REMOVED);
        assertThat(removed.removalReason()).isEqualTo("Vi phạm bản quyền");

        DocumentSubmissionResponse restored = service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.APPROVED, "Đã xác minh bản quyền"));

        assertThat(restored.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.PUBLIC);
        assertThat(restored.removalReason()).isNull();
        assertThat(document.getRemovedAt()).isNull();
    }

    @Test
    void statusChangeRequiresAReason() {
        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.REJECTED, "   ")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("reason");
        verify(submissionRepository, org.mockito.Mockito.never()).findByIdForUpdate(any());
    }

    @Test
    void approvalRequiresACollection() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(DOCUMENT_ID))
                .thenReturn(Optional.of(submission));

        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.APPROVED, "Tốt")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("collection");
        verify(notificationService, org.mockito.Mockito.never())
                .createDocumentStatusChangedNotification(any(), any(), any(), any(), any(), any(),
                        org.mockito.ArgumentMatchers.anyBoolean(), any());
    }

    @Test
    void onlyTheLatestSubmissionCanChangeStatus() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        DocumentSubmission newer = pendingSubmission(document);
        newer.setId(UUID.randomUUID());
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(DOCUMENT_ID))
                .thenReturn(Optional.of(newer));

        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.REJECTED, "Sai")))
                .isInstanceOf(ApiException.class)
                .satisfies(exception -> assertThat(((ApiException) exception).getStatus())
                        .isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void rejectsChangeToTheCurrentStatus() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(DOCUMENT_ID))
                .thenReturn(Optional.of(submission));

        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                statusChange(DocumentAdminStatus.PENDING_REVIEW, "Không đổi")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("already");
    }

    @Test
    void assignsCollectionsAndApprovesInOneSave() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        stubStatusChange(document, submission);
        when(collectionRepository.findBySlug("course")).thenReturn(Optional.of(collection("course", COLLECTION_ONE_ID)));
        when(tagRepository.findBySlug("java")).thenReturn(Optional.of(tag("java", TAG_ONE_ID)));

        DocumentSubmissionResponse response = service().updateSubmission(USER_ID, SUBMISSION_ID,
                new DocumentAdminUpdateRequest(List.of("course"), List.of("java"),
                        DocumentAdminStatus.APPROVED, "Đạt yêu cầu"));

        assertThat(response.collectionSlugs()).containsExactly("course");
        assertThat(response.tagSlugs()).containsExactly("java");
        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.APPROVED);
        assertThat(response.visibilityStatus()).isEqualTo(DocumentVisibilityStatus.PUBLIC);
    }

    @Test
    void taxonomyOnlyChangeNeedsNoReasonAndSendsNoNotification() {
        Document document = pendingDocument();
        DocumentSubmission submission = pendingSubmission(document);
        submission.setSubmittedBy(new UserAccount());
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(tagRepository.findBySlug("java")).thenReturn(Optional.of(tag("java", TAG_ONE_ID)));

        DocumentSubmissionResponse response = service().updateSubmission(USER_ID, SUBMISSION_ID,
                new DocumentAdminUpdateRequest(List.of(), List.of("java"), null, null));

        assertThat(response.tagSlugs()).containsExactly("java");
        assertThat(response.submissionStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_REVIEW);
        verify(notificationService, org.mockito.Mockito.never())
                .createDocumentStatusChangedNotification(any(), any(), any(), any(), any(), any(),
                        org.mockito.ArgumentMatchers.anyBoolean(), any());
    }

    @Test
    void publicDocumentCannotLoseAllCollections() {
        Document document = pendingDocument();
        document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
        document.getDocumentCollections().add(documentCollection(document, collection("course", COLLECTION_ONE_ID)));
        DocumentSubmission submission = pendingSubmission(document);
        submission.setStatus(DocumentSubmissionStatus.APPROVED);
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));

        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                new DocumentAdminUpdateRequest(List.of(), List.of(), null, null)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("public document");
    }

    @Test
    void rejectsEmptyOrPartialChanges() {
        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                new DocumentAdminUpdateRequest(null, null, null, null)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("No document changes");
        assertThatThrownBy(() -> service().updateSubmission(USER_ID, SUBMISSION_ID,
                new DocumentAdminUpdateRequest(List.of("course"), null, null, null)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("together");
    }

    @Test
    void replacesTaxonomyForAnApprovedDocumentAndDeduplicatesSlugs() {
        Document document = pendingDocument();
        document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
        document.getDocumentCollections().add(documentCollection(document, collection("old-collection", COLLECTION_ONE_ID)));
        document.getDocumentTags().add(documentTag(document, tag("old-tag", TAG_ONE_ID)));
        Collection replacementCollection = collection("replacement-collection", COLLECTION_TWO_ID);
        Tag replacementTag = tag("replacement-tag", TAG_TWO_ID);
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(collectionRepository.findBySlug("replacement-collection"))
                .thenReturn(Optional.of(replacementCollection));
        when(tagRepository.findBySlug("replacement-tag")).thenReturn(Optional.of(replacementTag));
        when(documentCollectionRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(documentTagRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var response = service().updateTaxonomy(
                DOCUMENT_ID,
                new DocumentTaxonomyUpdateRequest(
                        List.of("replacement-collection", "replacement-collection"),
                        List.of("replacement-tag", "replacement-tag")));

        assertThat(response.documentId()).isEqualTo(DOCUMENT_ID);
        assertThat(response.collectionSlugs()).containsExactly("replacement-collection");
        assertThat(response.tagSlugs()).containsExactly("replacement-tag");
        assertThat(document.getDocumentCollections())
                .extracting(link -> link.getCollection().getSlug())
                .containsExactly("replacement-collection");
        assertThat(document.getDocumentTags())
                .extracting(link -> link.getTag().getSlug())
                .containsExactly("replacement-tag");
        verify(documentCollectionRepository).deleteByDocument_Id(DOCUMENT_ID);
        verify(documentCollectionRepository).flush();
        verify(documentTagRepository).deleteByDocument_Id(DOCUMENT_ID);
        verify(documentTagRepository).flush();
    }

    @Test
    void clearsBothTaxonomyListsWhenSelectionsAreEmpty() {
        Document document = pendingDocument();
        document.getDocumentCollections().add(documentCollection(document, collection("old-collection", COLLECTION_ONE_ID)));
        document.getDocumentTags().add(documentTag(document, tag("old-tag", TAG_ONE_ID)));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));

        var response = service().updateTaxonomy(
                DOCUMENT_ID,
                new DocumentTaxonomyUpdateRequest(List.of(), List.of()));

        assertThat(response.collectionSlugs()).isEmpty();
        assertThat(response.tagSlugs()).isEmpty();
        assertThat(document.getDocumentCollections()).isEmpty();
        assertThat(document.getDocumentTags()).isEmpty();
        verify(documentCollectionRepository).deleteByDocument_Id(DOCUMENT_ID);
        verify(documentTagRepository).deleteByDocument_Id(DOCUMENT_ID);
        verify(documentCollectionRepository, org.mockito.Mockito.never()).saveAll(any());
        verify(documentTagRepository, org.mockito.Mockito.never()).saveAll(any());
    }

    @Test
    void rejectsUnknownTaxonomySlugBeforeDeletingExistingLinks() {
        Document document = pendingDocument();
        document.getDocumentCollections().add(documentCollection(document, collection("old-collection", COLLECTION_ONE_ID)));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(collectionRepository.findBySlug("missing-collection")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service().updateTaxonomy(
                DOCUMENT_ID,
                new DocumentTaxonomyUpdateRequest(List.of("missing-collection"), List.of())))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Collection not found");

        assertThat(document.getDocumentCollections())
                .extracting(link -> link.getCollection().getSlug())
                .containsExactly("old-collection");
        verify(documentCollectionRepository, org.mockito.Mockito.never()).deleteByDocument_Id(any());
        verify(documentTagRepository, org.mockito.Mockito.never()).deleteByDocument_Id(any());
    }

    @Test
    void rejectsBlankTaxonomySlugBeforeDeletingExistingLinks() {
        Document document = pendingDocument();
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));

        assertThatThrownBy(() -> service().updateTaxonomy(
                DOCUMENT_ID,
                new DocumentTaxonomyUpdateRequest(List.of("  "), List.of())))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Collection slug");

        verify(documentCollectionRepository, org.mockito.Mockito.never()).deleteByDocument_Id(any());
    }

    private Document pendingDocument() {
        Media media = new Media();
        media.setId(MEDIA_ID);
        media.setFileName("course.pdf");
        media.setMimeType("application/pdf");
        media.setSizeBytes(7);
        media.setStatus(MediaStatus.READY);
        media.setObjectKey("documents/object.pdf");

        Document document = new Document();
        document.setId(DOCUMENT_ID);
        document.setMedia(media);
        document.setTitle("My document");
        document.setSlug("my-document");
        document.setVisibilityStatus(DocumentVisibilityStatus.HIDDEN);
        return document;
    }

    private DocumentSubmission pendingSubmission(Document document) {
        DocumentSubmission submission = new DocumentSubmission();
        submission.setId(SUBMISSION_ID);
        submission.setDocument(document);
        submission.setMedia(document.getMedia());
        submission.setSubmissionTitle(document.getTitle());
        submission.setSubmissionDescription(document.getDescription());
        submission.setSubmissionSlug(document.getSlug());
        submission.setStatus(DocumentSubmissionStatus.PENDING_REVIEW);
        submission.setSubmittedAt(java.time.Instant.now());
        return submission;
    }

    private static DocumentAdminUpdateRequest statusChange(DocumentAdminStatus status, String reason) {
        return new DocumentAdminUpdateRequest(null, null, status, reason);
    }

    private void stubStatusChange(Document document, DocumentSubmission submission) {
        when(submissionRepository.findByIdForUpdate(SUBMISSION_ID)).thenReturn(Optional.of(submission));
        when(documentRepository.findByIdForUpdate(DOCUMENT_ID)).thenReturn(Optional.of(document));
        when(submissionRepository.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(DOCUMENT_ID))
                .thenReturn(Optional.of(submission));
        when(submissionRepository.saveAndFlush(any(DocumentSubmission.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(documentRepository.saveAndFlush(any(Document.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private DocumentService service() {
        return new DocumentService(
                storageService,
                mediaRepository,
                documentRepository,
                collectionRepository,
                documentCollectionRepository,
                submissionRepository,
                userAccountRepository,
                tagRepository,
                documentTagRepository,
                classificationEventWriter,
                notificationService,
                auditLogRepository,
                agentClassificationRepository,
                "pdf,docx,pptx,txt",
                5_242_880L);
    }

    private static Collection collection(String slug, UUID id) {
        Collection collection = new Collection();
        collection.setId(id);
        collection.setName(slug);
        collection.setSlug(slug);
        return collection;
    }

    private static Tag tag(String slug, UUID id) {
        Tag tag = new Tag();
        tag.setId(id);
        tag.setName(slug);
        tag.setSlug(slug);
        tag.setDescription(slug);
        return tag;
    }

    private static DocumentCollection documentCollection(Document document, Collection collection) {
        DocumentCollection link = new DocumentCollection();
        link.setId(new DocumentCollectionId(document.getId(), collection.getId()));
        link.setDocument(document);
        link.setCollection(collection);
        return link;
    }

    private static DocumentTag documentTag(Document document, Tag tag) {
        DocumentTag link = new DocumentTag();
        link.setDocument(document);
        link.setTag(tag);
        return link;
    }
}
