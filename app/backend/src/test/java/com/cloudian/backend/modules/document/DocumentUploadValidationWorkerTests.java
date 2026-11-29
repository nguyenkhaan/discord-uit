package com.cloudian.backend.modules.document;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.modules.document.messaging.ClassificationEventWriter;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.services.StorageService.StorageObjectMetadata;

@ExtendWith(MockitoExtension.class)
class DocumentUploadValidationWorkerTests {

    private static final UUID MEDIA_ID = UUID.fromString("00000000-0000-0000-0000-000000008001");
    private static final UUID SUBMISSION_ID = UUID.fromString("00000000-0000-0000-0000-000000008002");
    private static final byte[] PDF_PREFIX = {'%', 'P', 'D', 'F', '-'};

    @Mock
    private MediaRepository mediaRepository;

    @Mock
    private DocumentSubmissionRepository submissionRepository;

    @Mock
    private StorageService storageService;

    @Mock
    private ClassificationEventWriter classificationEventWriter;

    @Test
    void snapshotsVerifiedUploadAndEnqueuesClassification() {
        Media media = scanningMedia();
        DocumentSubmission submission = pendingSubmission();
        when(mediaRepository.lockNextScanningDocumentMedia()).thenReturn(Optional.of(media));
        when(submissionRepository.findFirstByMedia_IdAndStatus(
                MEDIA_ID, DocumentSubmissionStatus.PENDING_PROCESSING)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/upload.pdf"))
                .thenReturn(metadata("upload-etag"));
        when(storageService.copyObjectIfMatch(
                "documents/upload.pdf", "documents/verified/00000000-0000-0000-0000-000000008001.pdf", "upload-etag"))
                .thenReturn(metadata("snapshot-etag"));

        worker().processNext();

        assertThat(media.getStatus()).isEqualTo(MediaStatus.READY);
        assertThat(media.getObjectKey())
                .isEqualTo("documents/verified/00000000-0000-0000-0000-000000008001.pdf");
        assertThat(media.getUploadObjectKey()).isEqualTo("documents/upload.pdf");
        assertThat(media.getVerifiedEtag()).isEqualTo("snapshot-etag");
        assertThat(media.getValidationRetryAt()).isNull();
        assertThat(media.getScanCompletedAt()).isNotNull();
        verify(mediaRepository).saveAndFlush(media);
        verify(classificationEventWriter).enqueue(submission);
    }

    @Test
    void rejectsChangedSourceWithoutEnqueueingClassification() {
        Media media = scanningMedia();
        DocumentSubmission submission = pendingSubmission();
        when(mediaRepository.lockNextScanningDocumentMedia()).thenReturn(Optional.of(media));
        when(submissionRepository.findFirstByMedia_IdAndStatus(
                MEDIA_ID, DocumentSubmissionStatus.PENDING_PROCESSING)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/upload.pdf"))
                .thenReturn(metadata("different-etag"));

        worker().processNext();

        assertThat(media.getStatus()).isEqualTo(MediaStatus.REJECTED);
        assertThat(media.getScanCompletedAt()).isNotNull();
        assertThat(submission.getStatus()).isEqualTo(DocumentSubmissionStatus.REJECTED);
        assertThat(submission.getRejectionReason()).isNotBlank();
        assertThat(submission.getPurgeAt())
                .isAfter(Instant.now().plusSeconds(89L * 24 * 60 * 60))
                .isBefore(Instant.now().plusSeconds(91L * 24 * 60 * 60));
        verify(storageService, never()).copyObjectIfMatch(
                eq("documents/upload.pdf"), eq("documents/verified/00000000-0000-0000-0000-000000008001.pdf"),
                eq("upload-etag"));
        verify(classificationEventWriter, never()).enqueue(submission);
    }

    @Test
    void defersTransientStorageFailuresForLaterRetry() {
        Media media = scanningMedia();
        DocumentSubmission submission = pendingSubmission();
        when(mediaRepository.lockNextScanningDocumentMedia()).thenReturn(Optional.of(media));
        when(submissionRepository.findFirstByMedia_IdAndStatus(
                MEDIA_ID, DocumentSubmissionStatus.PENDING_PROCESSING)).thenReturn(Optional.of(submission));
        when(storageService.statObject("documents/upload.pdf"))
                .thenThrow(new StorageException("MinIO is unavailable"));

        worker().processNext();

        assertThat(media.getStatus()).isEqualTo(MediaStatus.SCANNING);
        assertThat(media.getValidationRetryAt())
                .isAfter(Instant.now())
                .isBefore(Instant.now().plusSeconds(31));
        assertThat(submission.getStatus()).isEqualTo(DocumentSubmissionStatus.PENDING_PROCESSING);
        verify(mediaRepository).saveAndFlush(media);
        verify(classificationEventWriter, never()).enqueue(submission);
    }

    private DocumentUploadValidationWorker worker() {
        return new DocumentUploadValidationWorker(
                mediaRepository,
                submissionRepository,
                storageService,
                classificationEventWriter);
    }

    private static Media scanningMedia() {
        Media media = new Media();
        media.setId(MEDIA_ID);
        media.setFileName("upload.pdf");
        media.setMimeType("application/pdf");
        media.setSizeBytes(8);
        media.setObjectKey("documents/upload.pdf");
        media.setUploadObjectKey("documents/upload.pdf");
        media.setVerifiedEtag("upload-etag");
        media.setStatus(MediaStatus.SCANNING);
        return media;
    }

    private static DocumentSubmission pendingSubmission() {
        DocumentSubmission submission = new DocumentSubmission();
        submission.setId(SUBMISSION_ID);
        submission.setStatus(DocumentSubmissionStatus.PENDING_PROCESSING);
        return submission;
    }

    private static StorageObjectMetadata metadata(String etag) {
        return new StorageObjectMetadata(8, "application/pdf", etag, PDF_PREFIX);
    }
}
