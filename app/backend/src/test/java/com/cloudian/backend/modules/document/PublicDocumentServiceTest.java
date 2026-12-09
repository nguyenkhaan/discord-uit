package com.cloudian.backend.modules.document;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.MediaStatus;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.DocumentSubmission;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.services.StorageService;

class PublicDocumentServiceTest {
    private final DocumentRepository documents = mock(DocumentRepository.class);
    private final DocumentSubmissionRepository submissions = mock(DocumentSubmissionRepository.class);
    private final StorageService storage = mock(StorageService.class);
    private final PublicDocumentDownloadTokenService tokens = mock(PublicDocumentDownloadTokenService.class);
    private final PublicDocumentService service = new PublicDocumentService(documents, submissions, storage, tokens);
    private final UUID documentId = UUID.randomUUID();

    @BeforeEach
    void publicDocument() {
        Document document = new Document();
        document.setId(documentId);
        document.setVisibilityStatus(DocumentVisibilityStatus.PUBLIC);
        Media media = new Media();
        media.setStatus(MediaStatus.READY);
        media.setObjectKey("file.pdf");
        media.setFileName("file.pdf");
        media.setMimeType("application/pdf");
        media.setSizeBytes(3);
        DocumentSubmission submission = new DocumentSubmission();
        submission.setStatus(DocumentSubmissionStatus.APPROVED);
        submission.setMedia(media);
        when(documents.findById(documentId)).thenReturn(Optional.of(document));
        when(submissions.findFirstByDocument_IdOrderBySubmittedAtDescIdDesc(documentId))
                .thenReturn(Optional.of(submission));
        when(storage.openObject("file.pdf")).thenReturn(new ByteArrayInputStream(new byte[3]));
    }

    @Test
    void previewDoesNotIncreaseDownloads() {
        when(tokens.verifyToken("preview")).thenReturn(
                new PublicDocumentDownloadTokenService.VerifiedToken(documentId, PublicDocumentDownloadTokenService.Purpose.PREVIEW));
        service.openPreview("preview");
        verify(documents, never()).incrementDownloadCount(documentId);
    }

    @Test
    void downloadIncreasesCountAfterOpeningFile() {
        when(tokens.verifyToken("download")).thenReturn(
                new PublicDocumentDownloadTokenService.VerifiedToken(documentId, PublicDocumentDownloadTokenService.Purpose.DOWNLOAD));
        service.openDownload("download");
        verify(documents).incrementDownloadCount(documentId);
        reset(documents, storage);
        when(documents.findById(documentId)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> service.openDownload("download"));
        verify(documents, never()).incrementDownloadCount(documentId);
    }

    @Test
    void sortDownloadsIsPassedBeforeLimit() {
        when(documents.searchPublicDocumentIds(null, null, null, "downloads", 30)).thenReturn(List.of());
        assertEquals(List.of(), service.search(null, null, null, null, "downloads"));
        verify(documents).searchPublicDocumentIds(null, null, null, "downloads", 30);
        assertThrows(RuntimeException.class, () -> service.search(null, null, null, null, "invalid"));
    }

    @Test
    void closesOpenedFileWhenTheTransactionRollsBack() throws Exception {
        InputStream stream = mock(InputStream.class);
        when(storage.openObject("file.pdf")).thenReturn(stream);
        when(tokens.verifyToken("download")).thenReturn(
                new PublicDocumentDownloadTokenService.VerifiedToken(documentId, PublicDocumentDownloadTokenService.Purpose.DOWNLOAD));
        doThrow(new IllegalStateException("db down")).when(documents).incrementDownloadCount(documentId);
        TransactionSynchronizationManager.initSynchronization();
        try {
            assertThrows(IllegalStateException.class, () -> service.openDownload("download"));
            verify(stream, never()).close();

            TransactionSynchronizationManager.getSynchronizations()
                    .forEach(sync -> sync.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK));

            verify(stream).close();
        } finally {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void keepsFileOpenForTheResponseWhenTheTransactionCommits() throws Exception {
        InputStream stream = mock(InputStream.class);
        when(storage.openObject("file.pdf")).thenReturn(stream);
        when(tokens.verifyToken("download")).thenReturn(
                new PublicDocumentDownloadTokenService.VerifiedToken(documentId, PublicDocumentDownloadTokenService.Purpose.DOWNLOAD));
        TransactionSynchronizationManager.initSynchronization();
        try {
            service.openDownload("download");
            TransactionSynchronizationManager.getSynchronizations()
                    .forEach(sync -> sync.afterCompletion(TransactionSynchronization.STATUS_COMMITTED));

            verify(stream, never()).close();
        } finally {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }
}
