package com.cloudian.backend.modules.chat;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.chat.dto.ChatAttachmentResponse;
import com.cloudian.backend.repositories.ChatMessageAttachmentRepository;
import com.cloudian.backend.repositories.MediaRepository;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

@ExtendWith(MockitoExtension.class)
class ChatAttachmentServiceTests {

    @Mock
    private ImageUploadService imageUploadService;

    @Mock
    private StorageService storageService;

    @Mock
    private MediaRepository mediaRepository;

    @Mock
    private ChatMessageAttachmentRepository attachmentRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    private ChatAttachmentService service;

    @BeforeEach
    void setUp() {
        service = new ChatAttachmentService(
                imageUploadService,
                storageService,
                mediaRepository,
                attachmentRepository,
                userAccountRepository);
    }

    @Test
    void uploadValidPdfUsesStorageServiceWithoutCallingImageUploadService() {
        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID mediaId = UUID.randomUUID();
        byte[] pdfBytes = "%PDF-1.7\nhello".getBytes(StandardCharsets.US_ASCII);
        MockMultipartFile file = new MockMultipartFile("file", "syllabus.pdf", "application/pdf", pdfBytes);

        UserAccount uploader = new UserAccount();
        uploader.setId(userId);
        when(userAccountRepository.getReferenceById(userId)).thenReturn(uploader);
        when(mediaRepository.saveAndFlush(any(Media.class))).thenAnswer(invocation -> {
            Media saved = invocation.getArgument(0);
            saved.setId(mediaId);
            return saved;
        });
        when(storageService.presignedGetUrl(any())).thenReturn("https://cdn.example/syllabus.pdf");

        ChatAttachmentResponse response = service.upload(serverId, userId, file);

        assertThat(response.mediaId()).isEqualTo(mediaId);
        assertThat(response.fileName()).isEqualTo("syllabus.pdf");
        assertThat(response.mimeType()).isEqualTo("application/pdf");
        assertThat(response.sizeBytes()).isEqualTo(pdfBytes.length);
        assertThat(response.url()).isEqualTo("https://cdn.example/syllabus.pdf");
        verify(storageService).upload(any(), any(), eq((long) pdfBytes.length), eq("application/pdf"));
        verify(imageUploadService, never()).uploadImage(any(), any());
    }

    @Test
    void uploadValidTxtAndDocxSucceed() {
        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UserAccount uploader = new UserAccount();
        uploader.setId(userId);
        when(userAccountRepository.getReferenceById(userId)).thenReturn(uploader);
        when(mediaRepository.saveAndFlush(any(Media.class))).thenAnswer(invocation -> {
            Media saved = invocation.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });
        when(storageService.presignedGetUrl(any())).thenReturn("https://cdn.example/doc");

        MockMultipartFile txt = new MockMultipartFile(
                "file", "notes.txt", "text/plain", "Ghi chu buoi hoc".getBytes(StandardCharsets.UTF_8));
        ChatAttachmentResponse txtRes = service.upload(serverId, userId, txt);
        assertThat(txtRes.mimeType()).isEqualTo("text/plain");

        byte[] docxBytes = new byte[] { 0x50, 0x4B, 0x03, 0x04, 0x14, 0x00 };
        MockMultipartFile docx = new MockMultipartFile(
                "file",
                "report.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                docxBytes);
        ChatAttachmentResponse docxRes = service.upload(serverId, userId, docx);
        assertThat(docxRes.mimeType())
                .isEqualTo("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    }

    @Test
    void uploadRejectsSpoofedPdfAndOversizedDocument() {
        UUID serverId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        MockMultipartFile fakePdf = new MockMultipartFile(
                "file", "evil.pdf", "application/pdf", "not a pdf".getBytes(StandardCharsets.UTF_8));
        assertThatThrownBy(() -> service.upload(serverId, userId, fakePdf))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Invalid PDF");

        byte[] huge = new byte[(int) ChatAttachmentService.MAX_DOCUMENT_BYTES + 1];
        huge[0] = 0x25;
        huge[1] = 0x50;
        huge[2] = 0x44;
        huge[3] = 0x46;
        huge[4] = 0x2D;
        MockMultipartFile bigPdf = new MockMultipartFile("file", "big.pdf", "application/pdf", huge);
        assertThatThrownBy(() -> service.upload(serverId, userId, bigPdf))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("5 MB");

        verify(storageService, never()).upload(any(), any(), anyLong(), any());
    }
}
