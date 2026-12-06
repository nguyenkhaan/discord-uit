package com.cloudian.backend.modules.report;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.CommentStatus;
import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;
import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.exceptions.StorageException;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.ChatMessage;
import com.cloudian.backend.models.Comment;
import com.cloudian.backend.models.Document;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.Report;
import com.cloudian.backend.models.ReportEvidence;
import com.cloudian.backend.models.Server;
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
import com.cloudian.backend.modules.report.dto.ReportEvidenceSnapshot;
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

import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final Logger LOGGER = LoggerFactory.getLogger(ReportService.class);
    private static final List<ReportStatus> ACTIVE_STATUSES = List.of(ReportStatus.OPEN, ReportStatus.IN_REVIEW);
    private static final Duration EVIDENCE_RETENTION = Duration.ofDays(180);
    private static final Duration AUDIT_RETENTION = Duration.ofDays(365);
    private static final Duration CHAT_PURGE_AFTER = Duration.ofDays(90);
    private static final int MAX_PAGE_SIZE = 50;
    private static final int MAX_EXCERPT_LENGTH = 300;
    private static final String ANONYMOUS_LABEL = "Ẩn danh";

    private final ReportRepository reportRepository;
    private final ReportEvidenceRepository reportEvidenceRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserAccountRepository userAccountRepository;
    private final DocumentRepository documentRepository;
    private final ForumPostRepository forumPostRepository;
    private final CommentRepository commentRepository;
    private final ServerRepository serverRepository;
    private final ServerMembershipRepository serverMembershipRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final DocumentService documentService;
    private final ForumModerationService forumModerationService;
    private final ForumCommentModerationService forumCommentModerationService;
    private final UserProfileImageService userProfileImageService;
    private final JsonMapper jsonMapper;

    @Transactional
    public ReportCreatedResponse createReport(UUID reporterUserId, CreateReportRequest request) {
        if (reportRepository.existsByReportedBy_IdAndTargetTypeAndTargetIdAndStatusIn(
                reporterUserId, request.targetType(), request.targetId(), ACTIVE_STATUSES)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Bạn đã báo cáo nội dung này và báo cáo đang chờ xử lý.");
        }

        ReportEvidenceSnapshot snapshot = resolveTargetAndBuildSnapshot(
                reporterUserId, request.targetType(), request.targetId());

        Instant now = Instant.now();
        Report report = new Report();
        report.setReportedBy(userAccountRepository.getReferenceById(reporterUserId));
        report.setTargetType(request.targetType());
        report.setTargetId(request.targetId());
        report.setReason(request.reason().trim());
        report.setDescription(request.description() == null || request.description().isBlank()
                ? null
                : request.description().trim());
        report.setStatus(ReportStatus.OPEN);
        report.setCreatedAt(now);

        Report saved = reportRepository.saveAndFlush(report);

        ReportEvidence evidence = new ReportEvidence();
        evidence.setReport(saved);
        evidence.setSourceType(request.targetType());
        evidence.setSnapshot(serializeSnapshot(snapshot));
        evidence.setCapturedAt(now);
        evidence.setPurgeAt(now.plus(EVIDENCE_RETENTION));
        reportEvidenceRepository.save(evidence);

        return new ReportCreatedResponse(
                saved.getId(),
                saved.getTargetType(),
                saved.getTargetId(),
                saved.getStatus(),
                saved.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public AdminReportPageResponse listReports(
            ReportStatus status,
            ReportTargetType targetType,
            String rawQuery,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        String query = rawQuery == null ? "" : rawQuery.trim();

        Page<Report> result = reportRepository.searchAdminReports(
                status, targetType, query, PageRequest.of(safePage, safeSize));
        List<Report> reports = result.getContent();

        Map<UUID, ReportEvidenceSnapshot> evidenceByReportId = loadLatestSnapshots(reports);
        Map<String, Long> duplicateCounts = loadDuplicateCounts(reports);
        long openCount = reportRepository.countByStatusIn(List.of(ReportStatus.OPEN));
        long inReviewCount = reportRepository.countByStatusIn(List.of(ReportStatus.IN_REVIEW));

        List<AdminReportResponse> items = reports.stream()
                .map(report -> toAdminResponse(
                        report,
                        duplicateCounts.getOrDefault(targetKey(report.getTargetType(), report.getTargetId()), 1L),
                        evidenceByReportId.get(report.getId())))
                .toList();

        return new AdminReportPageResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                openCount,
                inReviewCount);
    }

    @Transactional(readOnly = true)
    public AdminReportResponse getReport(UUID reportId) {
        Report report = findReport(reportId);
        long duplicateCount = reportRepository.countByTargetTypeAndTargetId(
                report.getTargetType(), report.getTargetId());
        ReportEvidenceSnapshot evidence = reportEvidenceRepository
                .findFirstByReport_IdOrderByCapturedAtDesc(reportId)
                .map(e -> deserializeSnapshot(e.getSnapshot()))
                .orElse(null);
        return toAdminResponse(report, duplicateCount, evidence);
    }

    @Transactional
    public AdminReportResponse updateReport(UUID adminUserId, UUID reportId, UpdateReportRequest request) {
        if (request.status() == ReportStatus.OPEN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot revert a report back to OPEN.");
        }
        Report report = findReport(reportId);
        UserAccount admin = userAccountRepository.getReferenceById(adminUserId);
        Instant now = Instant.now();

        String resolution = request.resolution() == null || request.resolution().isBlank()
                ? report.getResolution()
                : request.resolution().trim();

        report.setStatus(request.status());
        report.setResolution(resolution);
        if (request.status() == ReportStatus.IN_REVIEW) {
            report.setAssignedAdmin(admin);
        } else {
            report.setResolvedByAdmin(admin);
            report.setResolvedAt(now);
        }

        Report saved = reportRepository.save(report);
        recordAudit(
                admin,
                "REPORT_STATUS_UPDATED",
                saved,
                resolution != null ? resolution : "Updated report status to " + request.status(),
                now);
        return buildSingleAdminResponse(saved);
    }

    @Transactional
    public AdminReportResponse removeReportedContent(
            UUID adminUserId,
            UUID reportId,
            RemoveReportedContentRequest request) {
        Report report = findReport(reportId);
        String reason = request.reason().trim();
        Instant now = Instant.now();
        UserAccount admin = userAccountRepository.getReferenceById(adminUserId);

        switch (report.getTargetType()) {
            case DOCUMENT -> documentService.remove(
                    adminUserId, report.getTargetId(), new DocumentRemovalRequest(reason));
            case FORUM_POST -> forumModerationService.remove(report.getTargetId(), adminUserId, reason);
            case COMMENT -> forumCommentModerationService.remove(report.getTargetId(), adminUserId, reason);
            case SERVER -> {
                Server server = serverRepository.findByIdAndDeletedAtIsNull(report.getTargetId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found."));
                server.setStatus(ServerStatus.CLOSED);
                serverRepository.save(server);
            }
            case CHAT_MESSAGE -> {
                ChatMessage message = chatMessageRepository.findById(report.getTargetId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Message not found."));
                if (message.getDeletedAt() == null) {
                    message.setDeletedAt(now);
                    message.setDeletedBy(admin);
                    message.setDeletionReason(reason);
                    message.setPurgeAt(now.plus(CHAT_PURGE_AFTER));
                    chatMessageRepository.save(message);
                }
            }
            default -> throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Content removal is not supported for target type " + report.getTargetType() + ".");
        }

        report.setStatus(ReportStatus.RESOLVED);
        report.setResolution(reason);
        report.setResolvedByAdmin(admin);
        report.setResolvedAt(now);
        Report saved = reportRepository.save(report);

        recordAudit(admin, "REPORT_CONTENT_REMOVED", saved, reason, now);
        return buildSingleAdminResponse(saved);
    }

    private ReportEvidenceSnapshot resolveTargetAndBuildSnapshot(
            UUID reporterUserId,
            ReportTargetType targetType,
            UUID targetId) {
        return switch (targetType) {
            case DOCUMENT -> {
                Document doc = documentRepository.findById(targetId)
                        .filter(d -> d.getVisibilityStatus() == DocumentVisibilityStatus.PUBLIC
                                && d.getRemovedAt() == null)
                        .orElseThrow(() -> targetNotFound());
                UserAccount uploader = doc.getUploadedBy();
                yield new ReportEvidenceSnapshot(
                        doc.getTitle(),
                        shorten(doc.getDescription()),
                        displayName(uploader),
                        false,
                        uploader == null ? null : uploader.getId());
            }
            case FORUM_POST -> {
                ForumPost post = forumPostRepository.findById(targetId)
                        .filter(p -> p.getStatus() == ForumPostStatus.APPROVED && p.getDeletedAt() == null)
                        .orElseThrow(() -> targetNotFound());
                boolean anonymous = post.isAnonymous();
                UserAccount author = post.getAuthor();
                yield new ReportEvidenceSnapshot(
                        post.getTitle(),
                        shorten(extractPlainText(post.getContent())),
                        anonymous ? ANONYMOUS_LABEL : displayName(author),
                        anonymous,
                        anonymous || author == null ? null : author.getId());
            }
            case COMMENT -> {
                Comment comment = commentRepository.findById(targetId)
                        .filter(c -> c.getStatus() == CommentStatus.VISIBLE && c.getDeletedAt() == null)
                        .orElseThrow(() -> targetNotFound());
                boolean anonymous = comment.isAnonymous();
                UserAccount author = comment.getAuthor();
                String postTitle = comment.getForumPost() == null ? "Bình luận diễn đàn" : comment.getForumPost().getTitle();
                yield new ReportEvidenceSnapshot(
                        postTitle,
                        shorten(extractPlainText(comment.getContent())),
                        anonymous ? ANONYMOUS_LABEL : displayName(author),
                        anonymous,
                        anonymous || author == null ? null : author.getId());
            }
            case SERVER -> {
                Server server = serverRepository.findByIdAndDeletedAtIsNull(targetId)
                        .orElseThrow(() -> targetNotFound());
                serverMembershipRepository.findActiveRole(targetId, reporterUserId)
                        .orElseThrow(() -> targetNotFound());
                yield new ReportEvidenceSnapshot(
                        server.getName(),
                        shorten(server.getDescription()),
                        null,
                        false,
                        null);
            }
            case CHAT_MESSAGE -> {
                ChatMessage message = chatMessageRepository.findById(targetId)
                        .filter(m -> m.getDeletedAt() == null)
                        .orElseThrow(() -> targetNotFound());
                serverMembershipRepository.findActiveRole(message.getServer().getId(), reporterUserId)
                        .orElseThrow(() -> targetNotFound());
                yield new ReportEvidenceSnapshot(
                        message.getServer().getName(),
                        shorten(message.getContentText()),
                        displayName(message.getSender()),
                        false,
                        message.getSender() == null ? null : message.getSender().getId());
            }
            case USER_ACCOUNT -> {
                UserAccount target = userAccountRepository.findById(targetId)
                        .orElseThrow(() -> targetNotFound());
                yield new ReportEvidenceSnapshot(
                        displayName(target),
                        target.getEmail(),
                        displayName(target),
                        false,
                        target.getId());
            }
            case CALL_BEHAVIOR -> {
                Server server = serverRepository.findByIdAndDeletedAtIsNull(targetId)
                        .orElseThrow(() -> targetNotFound());
                serverMembershipRepository.findActiveRole(targetId, reporterUserId)
                        .orElseThrow(() -> targetNotFound());
                yield new ReportEvidenceSnapshot(
                        server.getName(),
                        "Báo cáo hành vi trong cuộc gọi",
                        null,
                        false,
                        null);
            }
        };
    }

    private Report findReport(UUID reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Report not found."));
    }

    private AdminReportResponse buildSingleAdminResponse(Report report) {
        long duplicateCount = reportRepository.countByTargetTypeAndTargetId(
                report.getTargetType(), report.getTargetId());
        ReportEvidenceSnapshot evidence = reportEvidenceRepository
                .findFirstByReport_IdOrderByCapturedAtDesc(report.getId())
                .map(e -> deserializeSnapshot(e.getSnapshot()))
                .orElse(null);
        return toAdminResponse(report, duplicateCount, evidence);
    }

    private Map<UUID, ReportEvidenceSnapshot> loadLatestSnapshots(List<Report> reports) {
        if (reports.isEmpty()) {
            return Map.of();
        }
        List<UUID> reportIds = reports.stream().map(Report::getId).toList();
        Map<UUID, ReportEvidenceSnapshot> map = new HashMap<>();
        for (ReportEvidence evidence : reportEvidenceRepository.findByReport_IdInOrderByCapturedAtDesc(reportIds)) {
            UUID rid = evidence.getReport().getId();
            map.putIfAbsent(rid, deserializeSnapshot(evidence.getSnapshot()));
        }
        return map;
    }

    private Map<String, Long> loadDuplicateCounts(List<Report> reports) {
        if (reports.isEmpty()) {
            return Map.of();
        }
        List<UUID> targetIds = reports.stream().map(Report::getTargetId).distinct().toList();
        Map<String, Long> map = new HashMap<>();
        for (ReportRepository.TargetReportCount row : reportRepository.countByTargetIdIn(targetIds)) {
            map.put(targetKey(row.getTargetType(), row.getTargetId()), row.getCount());
        }
        return map;
    }

    private AdminReportResponse toAdminResponse(
            Report report,
            long duplicateCount,
            ReportEvidenceSnapshot evidence) {
        UserAccount reporter = report.getReportedBy();
        return new AdminReportResponse(
                report.getId(),
                report.getTargetType(),
                report.getTargetId(),
                report.getReason(),
                report.getDescription(),
                report.getStatus(),
                report.getResolution(),
                reporter == null ? null : reporter.getId(),
                displayName(reporter),
                reporter == null ? null : resolveAvatarUrl(reporter.getAvatarUrl()),
                duplicateCount,
                evidence,
                report.getCreatedAt(),
                report.getResolvedAt());
    }

    private void recordAudit(
            UserAccount admin,
            String action,
            Report report,
            String purpose,
            Instant occurredAt) {
        AuditLog audit = new AuditLog();
        audit.setActorAdmin(admin);
        audit.setAction(action);
        audit.setTargetType(report.getTargetType().name());
        audit.setTargetId(report.getTargetId());
        audit.setReport(report);
        audit.setPurpose(purpose);
        audit.setOccurredAt(occurredAt);
        audit.setRetainUntil(occurredAt.plus(AUDIT_RETENTION));
        auditLogRepository.save(audit);
    }

    private String resolveAvatarUrl(String objectKey) {
        if (userProfileImageService == null || objectKey == null || objectKey.isBlank()) {
            return null;
        }
        try {
            return userProfileImageService.resolveAvatarUrl(objectKey);
        } catch (StorageException exception) {
            LOGGER.warn("Could not sign reporter avatar URL for {}", objectKey, exception);
            return null;
        }
    }

    private String serializeSnapshot(ReportEvidenceSnapshot snapshot) {
        try {
            return jsonMapper.writeValueAsString(snapshot);
        } catch (JacksonException exception) {
            throw new IllegalStateException("Could not serialize report evidence snapshot.", exception);
        }
    }

    private ReportEvidenceSnapshot deserializeSnapshot(String json) {
        if (json == null || json.isBlank()) {
            return null;
        }
        try {
            return jsonMapper.readValue(json, ReportEvidenceSnapshot.class);
        } catch (JacksonException exception) {
            LOGGER.warn("Could not parse report evidence snapshot", exception);
            return null;
        }
    }

    private String extractPlainText(String rawJson) {
        if (rawJson == null || rawJson.isBlank()) {
            return "";
        }
        try {
            JsonNode root = jsonMapper.readTree(rawJson);
            StringBuilder out = new StringBuilder();
            collectText(root, out);
            return out.toString().strip().replaceAll("\\s+", " ");
        } catch (JacksonException exception) {
            return rawJson;
        }
    }

    private static void collectText(JsonNode node, StringBuilder out) {
        if (node == null || node.isNull()) {
            return;
        }
        if (node.isObject()) {
            JsonNode textNode = node.get("text");
            if (textNode != null && textNode.isString()) {
                if (!out.isEmpty()) {
                    out.append(' ');
                }
                out.append(textNode.asString());
            }
            JsonNode content = node.get("content");
            if (content != null && content.isArray()) {
                for (JsonNode child : content) {
                    collectText(child, out);
                }
            }
        } else if (node.isArray()) {
            for (JsonNode child : node) {
                collectText(child, out);
            }
        } else if (node.isString()) {
            if (!out.isEmpty()) {
                out.append(' ');
            }
            out.append(node.asString());
        }
    }

    private static String shorten(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        String normalized = text.strip().replaceAll("\\s+", " ");
        return normalized.length() <= MAX_EXCERPT_LENGTH
                ? normalized
                : normalized.substring(0, MAX_EXCERPT_LENGTH - 1) + "…";
    }

    private static String displayName(UserAccount account) {
        if (account == null) {
            return "Thành viên";
        }
        if (account.getFullName() != null && !account.getFullName().isBlank()) {
            return account.getFullName();
        }
        return account.getEmail() != null ? account.getEmail() : "Thành viên";
    }

    private static String targetKey(ReportTargetType type, UUID id) {
        return type.name() + ":" + id;
    }

    private static ApiException targetNotFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Reported target not found.");
    }
}
