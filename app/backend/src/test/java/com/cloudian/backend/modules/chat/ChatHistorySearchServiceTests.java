package com.cloudian.backend.modules.chat;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import com.cloudian.backend.commons.enums.ChatMessageType;
import com.cloudian.backend.commons.enums.MessageLinkType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.ChatMessageAttachment;
import com.cloudian.backend.models.Media;
import com.cloudian.backend.models.Server;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.chat.dto.ChatLinkedContentPreview;
import com.cloudian.backend.modules.chat.dto.ChatMessageSearchResponse;
import com.cloudian.backend.modules.chat.dto.ServerAttachmentPageResponse;
import com.cloudian.backend.modules.chat.dto.ServerMediaSummaryResponse;
import com.cloudian.backend.modules.chat.dto.ServerSharedLinkPageResponse;
import com.cloudian.backend.repositories.ChatMessageAttachmentRepository;
import com.cloudian.backend.repositories.ChatMessageRepository;

@ExtendWith(MockitoExtension.class)
class ChatHistorySearchServiceTests {

    @Mock
    private ChatMessageRepository chatMessageRepository;

    @Mock
    private ChatMessageAttachmentRepository attachmentRepository;

    @Mock
    private ChatAttachmentService attachmentService;

    @Mock
    private LinkedContentPreviewService linkedContentPreviewService;

    private ChatHistorySearchService service;

    @BeforeEach
    void setUp() {
        service = new ChatHistorySearchService(
                chatMessageRepository,
                attachmentRepository,
                attachmentService,
                linkedContentPreviewService);
    }

    @Test
    void searchMessagesReturnsEmptyWhenQueryBlank() {
        UUID serverId = UUID.randomUUID();
        ChatMessageSearchResponse response = service.searchMessages(serverId, "   ", 0, 20);
        assertThat(response.items()).isEmpty();
        assertThat(response.totalElements()).isZero();
        verify(chatMessageRepository, never()).searchByServerId(any(), any(), any());
    }

    @Test
    void searchMessagesReturnsMatchingUserMessages() {
        UUID serverId = UUID.randomUUID();
        ChatMessage msg = message(serverId, "Lịch họp đồ án tuần sau");
        when(chatMessageRepository.searchByServerId(eq(serverId), eq("đồ án"), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(msg), PageRequest.of(0, 20), 1));
        when(attachmentService.findByMessageIds(List.of(msg.getId()))).thenReturn(Map.of());
        when(linkedContentPreviewService.previewsFor(List.of(msg))).thenReturn(Map.of());

        ChatMessageSearchResponse response = service.searchMessages(serverId, " đồ án ", 0, 20);

        assertThat(response.totalElements()).isEqualTo(1);
        assertThat(response.items()).hasSize(1);
        assertThat(response.items().get(0).contentText()).isEqualTo("Lịch họp đồ án tuần sau");
    }

    @Test
    void getMediaSummaryAggregatesCountsFromRepositories() {
        UUID serverId = UUID.randomUUID();
        when(attachmentRepository.countImagesByServerId(serverId)).thenReturn(7L);
        when(attachmentRepository.countFilesByServerId(serverId)).thenReturn(3L);
        when(chatMessageRepository.countLinkMessagesByServerId(serverId)).thenReturn(5L);

        ServerMediaSummaryResponse summary = service.getMediaSummary(serverId);

        assertThat(summary).isEqualTo(new ServerMediaSummaryResponse(7L, 3L, 5L));
    }

    @Test
    void listAttachmentsSupportsFileAndRejectsInvalidKind() {
        UUID serverId = UUID.randomUUID();
        ChatMessage msg = message(serverId, "");
        Media media = new Media();
        media.setId(UUID.randomUUID());
        media.setFileName("notes.pdf");
        media.setMimeType("application/pdf");
        media.setSizeBytes(2048);
        media.setObjectKey("chat/" + serverId + "/notes.pdf");

        ChatMessageAttachment att = new ChatMessageAttachment();
        att.setMessage(msg);
        att.setMedia(media);

        when(attachmentRepository.findFilesByServerId(eq(serverId), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(att), PageRequest.of(0, 20), 1));
        when(attachmentService.viewUrl(media.getObjectKey())).thenReturn("https://cdn.example/notes.pdf");

        ServerAttachmentPageResponse page = service.listAttachments(serverId, "file", 0, 20);
        assertThat(page.items()).hasSize(1);
        assertThat(page.items().get(0).fileName()).isEqualTo("notes.pdf");
        assertThat(page.items().get(0).url()).isEqualTo("https://cdn.example/notes.pdf");

        assertThatThrownBy(() -> service.listAttachments(serverId, "video", 0, 20))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void listLinksExtractsBothLinkedContentAndHttpUrls() {
        UUID serverId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();
        ChatMessage msg = message(serverId, "Xem thêm https://uit.edu.vn/docs.");
        msg.setLinkedContentType(MessageLinkType.FORUM_POST);
        msg.setLinkedContentId(postId);

        when(chatMessageRepository.findLinkMessagesByServerId(eq(serverId), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(msg), PageRequest.of(0, 20), 1));
        when(linkedContentPreviewService.previewsFor(List.of(msg)))
                .thenReturn(Map.of(msg.getId(), new ChatLinkedContentPreview(
                        MessageLinkType.FORUM_POST, postId, null, "Đề cương SE347", null, true)));

        ServerSharedLinkPageResponse page = service.listLinks(serverId, 0, 20);

        assertThat(page.items()).hasSize(2);
        assertThat(page.items().get(0).url()).isEqualTo("/forum/" + postId);
        assertThat(page.items().get(0).title()).isEqualTo("Đề cương SE347");
        assertThat(page.items().get(1).url()).isEqualTo("https://uit.edu.vn/docs");
    }

    private static ChatMessage message(UUID serverId, String content) {
        Server server = new Server();
        server.setId(serverId);
        UserAccount sender = new UserAccount();
        sender.setId(UUID.randomUUID());
        ChatMessage msg = new ChatMessage();
        msg.setId(UUID.randomUUID());
        msg.setServer(server);
        msg.setSender(sender);
        msg.setClientRequestId(UUID.randomUUID());
        msg.setMessageType(ChatMessageType.USER);
        msg.setContentText(content);
        msg.setCreatedAt(Instant.parse("2026-12-05T12:00:00Z"));
        return msg;
    }
}
