package com.cloudian.backend.modules.admin;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.models.Report;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.admin.dto.AdminOverviewResponse;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.ReportRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

@Service
public class AdminOverviewService {

    static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int REGISTRATION_WINDOW_DAYS = 7;
    private static final int LATEST_REPORTS_LIMIT = 4;
    private static final List<ReportStatus> PENDING_REPORT_STATUSES = List.of(
            ReportStatus.OPEN,
            ReportStatus.IN_REVIEW);

    private final UserAccountRepository userAccountRepository;
    private final ServerRepository serverRepository;
    private final DocumentRepository documentRepository;
    private final DocumentSubmissionRepository documentSubmissionRepository;
    private final ForumPostRepository forumPostRepository;
    private final ReportRepository reportRepository;
    private final Clock clock;

    @Autowired
    public AdminOverviewService(
            UserAccountRepository userAccountRepository,
            ServerRepository serverRepository,
            DocumentRepository documentRepository,
            DocumentSubmissionRepository documentSubmissionRepository,
            ForumPostRepository forumPostRepository,
            ReportRepository reportRepository) {
        this(
                userAccountRepository,
                serverRepository,
                documentRepository,
                documentSubmissionRepository,
                forumPostRepository,
                reportRepository,
                Clock.systemUTC());
    }

    AdminOverviewService(
            UserAccountRepository userAccountRepository,
            ServerRepository serverRepository,
            DocumentRepository documentRepository,
            DocumentSubmissionRepository documentSubmissionRepository,
            ForumPostRepository forumPostRepository,
            ReportRepository reportRepository,
            Clock clock) {
        this.userAccountRepository = userAccountRepository;
        this.serverRepository = serverRepository;
        this.documentRepository = documentRepository;
        this.documentSubmissionRepository = documentSubmissionRepository;
        this.forumPostRepository = forumPostRepository;
        this.reportRepository = reportRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        long totalAccounts = userAccountRepository.count();
        long totalServers = serverRepository.countByDeletedAtIsNull();
        long totalDocuments = documentRepository.countByRemovedAtIsNull();
        long pendingReports = reportRepository.countByStatusIn(PENDING_REPORT_STATUSES);
        long pendingDocuments = documentSubmissionRepository
                .countByStatusAndDocument_RemovedAtIsNull(DocumentSubmissionStatus.PENDING_REVIEW);
        long pendingForumPosts = forumPostRepository
                .countByStatusAndDeletedAtIsNull(ForumPostStatus.PENDING_REVIEW);

        LocalDate today = LocalDate.now(clock.withZone(VN_ZONE));
        LocalDate startDay = today.minusDays(REGISTRATION_WINDOW_DAYS - 1L);
        Instant since = startDay.atStartOfDay(VN_ZONE).toInstant();

        Map<LocalDate, Long> countsByDay = new HashMap<>();
        for (Instant createdAt : userAccountRepository.findCreatedAtSince(since)) {
            if (createdAt == null) {
                continue;
            }
            LocalDate day = createdAt.atZone(VN_ZONE).toLocalDate();
            if (!day.isBefore(startDay) && !day.isAfter(today)) {
                countsByDay.merge(day, 1L, Long::sum);
            }
        }

        List<AdminOverviewResponse.DailyRegistration> series = new ArrayList<>(REGISTRATION_WINDOW_DAYS);
        long newAccounts7Days = 0L;
        for (int offset = 0; offset < REGISTRATION_WINDOW_DAYS; offset++) {
            LocalDate day = startDay.plusDays(offset);
            long count = countsByDay.getOrDefault(day, 0L);
            newAccounts7Days += count;
            series.add(new AdminOverviewResponse.DailyRegistration(day.toString(), count));
        }

        List<AdminOverviewResponse.PendingReportSummary> latestPendingReports = reportRepository
                .findLatestByStatusWithReporter(ReportStatus.OPEN, PageRequest.of(0, LATEST_REPORTS_LIMIT))
                .stream()
                .map(AdminOverviewService::toPendingReportSummary)
                .toList();

        return new AdminOverviewResponse(
                new AdminOverviewResponse.Counts(
                        totalAccounts,
                        totalServers,
                        totalDocuments,
                        pendingReports,
                        pendingDocuments,
                        pendingForumPosts),
                newAccounts7Days,
                series,
                latestPendingReports);
    }

    private static AdminOverviewResponse.PendingReportSummary toPendingReportSummary(Report report) {
        UserAccount reporter = report.getReportedBy();
        String reporterName = reporter != null && reporter.getFullName() != null && !reporter.getFullName().isBlank()
                ? reporter.getFullName()
                : "Thành viên";
        return new AdminOverviewResponse.PendingReportSummary(
                report.getId(),
                report.getTargetType(),
                report.getTargetId(),
                report.getReason(),
                reporterName,
                report.getCreatedAt());
    }
}
