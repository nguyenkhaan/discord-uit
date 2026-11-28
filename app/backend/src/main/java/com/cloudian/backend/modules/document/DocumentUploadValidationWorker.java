package com.cloudian.backend.modules.document;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.exceptions.StorageObjectChangedException;
import com.cloudian.backend.exceptions.StorageObjectNotFoundException;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.modules.document.messaging.ClassificationEventWriter;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.services.StorageService;
import com.cloudian.backend.services.StorageService.StorageObjectMetadata;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DocumentUploadValidationWorker {

    private static final Logger LOGGER = LoggerFactory.getLogger(DocumentUploadValidationWorker.class);
    private static final Duration RETRY_DELAY = Duration.ofSeconds(30);
    private static final Duration REJECTION_RETENTION = Duration.ofDays(90);
    private static final String REJECTION_REASON =
            "The uploaded file could not be verified. Please upload it again.";
    private static final String VERIFIED_FOLDER = "documents/verified";

    private final MediaRepository mediaRepository;
    private final DocumentSubmissionRepository submissionRepository;
    private final StorageService storageService;
    private final ClassificationEventWriter classificationEventWriter;

    @Scheduled(fixedDelayString = "${app.document.upload-validation.poll-delay-ms:5000}")
    @Transactional
    public void processNext() {
        Media media = mediaRepository.lockNextScanningDocumentMedia().orElse(null);
        if (media == null) {
            return;
        }

        DocumentSubmission submission = submissionRepository
                .findFirstByMedia_IdAndStatus(media.getId(), DocumentSubmissionStatus.PENDING_PROCESSING)
                .orElse(null);
        if (submission == null) {
            reject(media, null, "No pending document submission exists for this media.");
            return;
        }

        String uploadObjectKey = media.getUploadObjectKey() == null
                ? media.getObjectKey()
                : media.getUploadObjectKey();
        StorageObjectMetadata metadata;
        try {
            metadata = storageService.statObject(uploadObjectKey);
        } catch (StorageObjectNotFoundException exception) {
            reject(media, submission, "The uploaded object is missing from storage.");
            return;
        } catch (StorageException exception) {
            defer(media, exception);
            return;
        }

        var failure = DocumentUploadIntegrityValidator.findStoredObjectFailure(media, metadata);
        if (failure.isPresent()) {
            reject(media, submission, failure.get());
            return;
        }

        String verifiedObjectKey = verifiedObjectKey(media);
        StorageObjectMetadata verifiedMetadata;
        try {
            verifiedMetadata = storageService.copyObjectIfMatch(
                    uploadObjectKey,
                    verifiedObjectKey,
                    media.getVerifiedEtag());
        } catch (StorageObjectNotFoundException exception) {
            reject(media, submission, "The uploaded object disappeared before it could be verified.");
            return;
        } catch (StorageObjectChangedException exception) {
            reject(media, submission, "The uploaded object changed after upload verification.");
            return;
        } catch (StorageException exception) {
            defer(media, exception);
            return;
        }

        failure = DocumentUploadIntegrityValidator.findMetadataFailure(media, verifiedMetadata);
        if (failure.isPresent() || verifiedMetadata.etag() == null || verifiedMetadata.etag().isBlank()) {
            reject(media, submission, failure.orElse("The verified object has no ETag."));
            return;
        }

        media.setObjectKey(verifiedObjectKey);
        media.setVerifiedEtag(verifiedMetadata.etag());
        media.setValidationRetryAt(null);
        media.setStatus(MediaStatus.READY);
        media.setScanCompletedAt(Instant.now());
        mediaRepository.saveAndFlush(media);
        classificationEventWriter.enqueue(submission);
        LOGGER.info("Upload integrity verification completed for media {}", media.getId());
    }

    private void defer(Media media, StorageException exception) {
        media.setValidationRetryAt(Instant.now().plus(RETRY_DELAY));
        mediaRepository.saveAndFlush(media);
        LOGGER.warn("Could not verify media {}; it will be retried after {}", media.getId(), RETRY_DELAY, exception);
    }

    private void reject(Media media, DocumentSubmission submission, String details) {
        Instant rejectedAt = Instant.now();
        media.setValidationRetryAt(null);
        media.setStatus(MediaStatus.REJECTED);
        media.setScanCompletedAt(rejectedAt);
        mediaRepository.saveAndFlush(media);
        if (submission != null) {
            submission.setStatus(DocumentSubmissionStatus.REJECTED);
            submission.setRejectionReason(REJECTION_REASON);
            submission.setPurgeAt(rejectedAt.plus(REJECTION_RETENTION));
            submissionRepository.saveAndFlush(submission);
        }
        LOGGER.warn("Rejected media {} during upload integrity verification: {}", media.getId(), details);
    }

    private static String verifiedObjectKey(Media media) {
        String fileName = media.getFileName();
        int dot = fileName == null ? -1 : fileName.lastIndexOf('.');
        String extension = dot < 0 ? "" : fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
        return VERIFIED_FOLDER + "/" + media.getId() + (extension.isEmpty() ? "" : "." + extension);
    }
}
