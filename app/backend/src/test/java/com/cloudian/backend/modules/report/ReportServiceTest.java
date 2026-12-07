package com.cloudian.backend.modules.report;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.Report;
import com.cloudian.backend.models.ReportEvidence;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.document.DocumentService;
import com.cloudian.backend.modules.document.dto.DocumentRemovalRequest;
import com.cloudian.backend.modules.forum.ForumCommentModerationService;
import com.cloudian.backend.modules.forum.ForumModerationService;
import com.cloudian.backend.modules.report.dto.AdminReportPageResponse;
import com.cloudian.backend.modules.report.dto.AdminReportResponse;
import com.cloudian.backend.modules.report.dto.CreateReportRequest;
import com.cloudian.backend.modules.report.dto.RemoveReportedContentRequest;
import com.cloudian.backend.modules.report.dto.ReportCreatedResponse;
import com.cloudian.backend.modules.report.dto.UpdateReportRequest;
import com.cloudian.backend.modules.user.UserProfileImageService;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.ChatMessageRepository;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.ReportEvidenceRepository;
import com.cloudian.backend.repositories.ReportRepository;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import tools.jackson.databind.json.JsonMapper;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock
    private ReportRepository reportRepository;
    @Mock
    private ReportEvidenceRepository reportEvidenceRepository;
    @Mock
    private AuditLogRepository auditLogRepository;
    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private ForumPostRepository forumPostRepository;
    @Mock
    private CommentRepository commentRepository;
    @Mock
    private ServerRepository serverRepository;
    @Mock
    private ServerMembershipRepository serverMembershipRepository;
    @Mock
    private ChatMessageRepository chatMessageRepository;
    @Mock
    private DocumentService documentService;
    @Mock
    private ForumModerationService forumModerationService;
    @Mock
    private ForumCommentModerationService forumCommentModerationService;
    @Mock
    private UserProfileImageService userProfileImageService;

    private ReportService service;

    @BeforeEach
    void setUp() {
        service = new ReportService(
                reportRepository,
                reportEvidenceRepository,
                auditLogRepository,
                userAccountRepository,
                documentRepository,
                forumPostRepository,
                commentRepository,
                serverRepository,
                serverMembershipRepository,
                chatMessageRepository,
                documentService,
                forumModerationService,
                forumCommentModerationService,
                userProfileImageService,
                JsonMapper.builder().build());
    }

    @Test
    void createReportSavesReportAndEvidenceSnapshotForAnonymousForumPost() {
        UUID reporterId = UUID.randomUUID();
        UUID postId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        UserAccount reporter = user(reporterId, "Lan");
        UserAccount author = user(authorId, "Bí mật");

        ForumPost post = new ForumPost();
        post.setId(postId);
        post.setAuthor(author);
        post.setTitle("Bài viết spam");
        post.setContent("{\"type\":\"doc\",\"content\":[{\"type\":\"paragraph\",\"content\":[{\"type\":\"text\",\"text\":\"Quảng cáo rác\"}]}]}");
        post.setAnonymous(true);
        post.setStatus(ForumPostStatus.APPROVED);

        when(reportRepository.existsByReportedBy_IdAndTargetTypeAndTargetIdAndStatusIn(
                eq(reporterId), eq(ReportTargetType.FORUM_POST), eq(postId), any())).thenReturn(false);
        when(forumPostRepository.findById(postId)).thenReturn(Optional.of(post));
        when(userAccountRepository.getReferenceById(reporterId)).thenReturn(reporter);
        when(reportRepository.saveAndFlush(any(Report.class))).thenAnswer(inv -> {
            Report r = inv.getArgument(0);
            r.setId(UUID.randomUUID());
            return r;
        });

        ReportCreatedResponse response = service.createReport(
                reporterId,
                new CreateReportRequest(ReportTargetType.FORUM_POST, postId, "SPAM", "Nội dung quảng cáo"));

        assertThat(response.status()).isEqualTo(ReportStatus.OPEN);
        ArgumentCaptor<ReportEvidence> evidenceCaptor = ArgumentCaptor.forClass(ReportEvidence.class);
        verify(reportEvidenceRepository).save(evidenceCaptor.capture());
        ReportEvidence savedEvidence = evidenceCaptor.getValue();
        assertThat(savedEvidence.getSourceType()).isEqualTo(ReportTargetType.FORUM_POST);
        assertThat(savedEvidence.getSnapshot()).contains("Bài viết spam");
        assertThat(savedEvidence.getSnapshot()).contains("Quảng cáo rác");
        assertThat(savedEvidence.getSnapshot()).contains("\"anonymous\":true");
        assertThat(savedEvidence.getSnapshot()).doesNotContain("Bí mật");
        assertThat(Duration.between(savedEvidence.getCapturedAt(), savedEvidence.getPurgeAt()).toDays())
                .isEqualTo(180);
    }

    @Test
    void createReportRejectsDuplicateActiveReportWith409() {
        UUID reporterId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        when(reportRepository.existsByReportedBy_IdAndTargetTypeAndTargetIdAndStatusIn(
                eq(reporterId), eq(ReportTargetType.DOCUMENT), eq(docId), any())).thenReturn(true);

        assertThatThrownBy(() -> service.createReport(
                reporterId,
                new CreateReportRequest(ReportTargetType.DOCUMENT, docId, "COPYRIGHT", null)))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void listReportsIncludesDuplicateCountAndLatestEvidence() {
        UUID reportId = UUID.randomUUID();
        UUID targetId = UUID.randomUUID();
        Report report = report(reportId, ReportTargetType.DOCUMENT, targetId, ReportStatus.OPEN);

        ReportEvidence evidence = new ReportEvidence();
        evidence.setReport(report);
        evidence.setSnapshot("{\"title\":\"Tài liệu A\",\"excerpt\":\"Mô tả\",\"authorDisplayName\":\"An\",\"anonymous\":false}");

        ReportRepository.TargetReportCount countRow = mock(ReportRepository.TargetReportCount.class);
        when(countRow.getTargetType()).thenReturn(ReportTargetType.DOCUMENT);
        when(countRow.getTargetId()).thenReturn(targetId);
        when(countRow.getCount()).thenReturn(3L);

        when(reportRepository.searchAdminReports(eq(ReportStatus.OPEN), eq(null), eq(""), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(report), PageRequest.of(0, 20), 1));
        when(reportEvidenceRepository.findByReport_IdInOrderByCapturedAtDesc(List.of(reportId)))
                .thenReturn(List.of(evidence));
        when(reportRepository.countByTargetIdIn(List.of(targetId))).thenReturn(List.of(countRow));
        when(reportRepository.countByStatusIn(any())).thenReturn(2L);

        AdminReportPageResponse page = service.listReports(ReportStatus.OPEN, null, "", 0, 20);

        assertThat(page.openCount()).isEqualTo(2L);
        assertThat(page.items()).hasSize(1);
        assertThat(page.items().get(0).duplicateCount()).isEqualTo(3L);
        assertThat(page.items().get(0).evidence().title()).isEqualTo("Tài liệu A");
    }

    @Test
    void updateReportPersistsResolutionAndAuditLog() {
        UUID adminId = UUID.randomUUID();
        UUID reportId = UUID.randomUUID();
        UUID targetId = UUID.randomUUID();
        Report report = report(reportId, ReportTargetType.FORUM_POST, targetId, ReportStatus.OPEN);
        UserAccount admin = user(adminId, "Admin");

        when(reportRepository.findById(reportId)).thenReturn(Optional.of(report));
        when(userAccountRepository.getReferenceById(adminId)).thenReturn(admin);
        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> inv.getArgument(0));
        when(reportRepository.countByTargetTypeAndTargetId(ReportTargetType.FORUM_POST, targetId)).thenReturn(1L);
        when(reportEvidenceRepository.findFirstByReport_IdOrderByCapturedAtDesc(reportId))
                .thenReturn(Optional.empty());

        AdminReportResponse response = service.updateReport(
                adminId, reportId, new UpdateReportRequest(ReportStatus.DISMISSED, "Không vi phạm"));

        assertThat(response.status()).isEqualTo(ReportStatus.DISMISSED);
        assertThat(response.resolution()).isEqualTo("Không vi phạm");
        assertThat(response.resolvedAt()).isNotNull();

        ArgumentCaptor<AuditLog> auditCaptor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        assertThat(auditCaptor.getValue().getAction()).isEqualTo("REPORT_STATUS_UPDATED");
        assertThat(auditCaptor.getValue().getReport()).isEqualTo(report);
    }

    @Test
    void removeReportedContentDelegatesToDocumentServiceAndLogsAudit() {
        UUID adminId = UUID.randomUUID();
        UUID reportId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        Report report = report(reportId, ReportTargetType.DOCUMENT, docId, ReportStatus.OPEN);
        UserAccount admin = user(adminId, "Admin");

        when(reportRepository.findById(reportId)).thenReturn(Optional.of(report));
        when(userAccountRepository.getReferenceById(adminId)).thenReturn(admin);
        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> inv.getArgument(0));
        when(reportRepository.countByTargetTypeAndTargetId(ReportTargetType.DOCUMENT, docId)).thenReturn(1L);
        when(reportEvidenceRepository.findFirstByReport_IdOrderByCapturedAtDesc(reportId))
                .thenReturn(Optional.empty());

        AdminReportResponse response = service.removeReportedContent(
                adminId, reportId, new RemoveReportedContentRequest("Vi phạm bản quyền"));

        verify(documentService).remove(adminId, docId, new DocumentRemovalRequest("Vi phạm bản quyền"));
        assertThat(response.status()).isEqualTo(ReportStatus.RESOLVED);
        assertThat(response.resolution()).isEqualTo("Vi phạm bản quyền");

        ArgumentCaptor<AuditLog> auditCaptor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        assertThat(auditCaptor.getValue().getAction()).isEqualTo("REPORT_CONTENT_REMOVED");
    }

    private static UserAccount user(UUID id, String name) {
        UserAccount u = new UserAccount();
        u.setId(id);
        u.setFullName(name);
        return u;
    }

    private static Report report(UUID id, ReportTargetType type, UUID targetId, ReportStatus status) {
        Report r = new Report();
        r.setId(id);
        r.setReportedBy(user(UUID.randomUUID(), "Người báo cáo"));
        r.setTargetType(type);
        r.setTargetId(targetId);
        r.setReason("SPAM");
        r.setStatus(status);
        r.setCreatedAt(Instant.parse("2026-12-05T10:00:00Z"));
        return r;
    }
}
