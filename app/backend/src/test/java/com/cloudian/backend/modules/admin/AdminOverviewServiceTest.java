package com.cloudian.backend.modules.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;

import com.cloudian.backend.commons.enums.DocumentSubmissionStatus;
import com.cloudian.backend.commons.enums.ForumPostStatus;
import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;
import com.cloudian.backend.models.Report;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.admin.dto.AdminOverviewResponse;
import com.cloudian.backend.repositories.DocumentRepository;
import com.cloudian.backend.repositories.DocumentSubmissionRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.ReportRepository;
import com.cloudian.backend.repositories.ServerRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class AdminOverviewServiceTest {

    @Mock
    private UserAccountRepository userAccountRepository;
    @Mock
    private ServerRepository serverRepository;
    @Mock
    private DocumentRepository documentRepository;
    @Mock
    private DocumentSubmissionRepository documentSubmissionRepository;
    @Mock
    private ForumPostRepository forumPostRepository;
    @Mock
    private ReportRepository reportRepository;

    @Test
    void getOverviewReturnsSevenConsecutiveVnDaysWithZerosAndAccurateCounts() {
        // 2026-12-05T10:00:00+07:00 == 2026-12-05T03:00:00Z
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-05T03:00:00Z"), ZoneOffset.UTC);
        AdminOverviewService service = new AdminOverviewService(
                userAccountRepository,
                serverRepository,
                documentRepository,
                documentSubmissionRepository,
                forumPostRepository,
                reportRepository,
                fixedClock);

        when(userAccountRepository.count()).thenReturn(120L);
        when(serverRepository.countByDeletedAtIsNull()).thenReturn(15L);
        when(documentRepository.countByRemovedAtIsNull()).thenReturn(84L);
        when(reportRepository.countByStatusIn(any())).thenReturn(6L);
        when(documentSubmissionRepository.countByStatusAndDocument_RemovedAtIsNull(
                DocumentSubmissionStatus.PENDING_REVIEW)).thenReturn(9L);
        when(forumPostRepository.countByStatusAndDeletedAtIsNull(ForumPostStatus.PENDING_REVIEW))
                .thenReturn(4L);

        // 2026-12-04T18:30:00Z is 2026-12-05 01:30 in Asia/Ho_Chi_Minh!
        when(userAccountRepository.findCreatedAtSince(any(Instant.class))).thenReturn(List.of(
                Instant.parse("2026-11-29T05:00:00Z"), // 2026-11-29 VN
                Instant.parse("2026-12-03T10:00:00Z"), // 2026-12-03 VN
                Instant.parse("2026-12-04T18:30:00Z"), // 2026-12-05 VN
                Instant.parse("2026-12-05T01:00:00Z")  // 2026-12-05 VN
        ));

        UserAccount reporter = new UserAccount();
        reporter.setId(UUID.randomUUID());
        reporter.setFullName("Nguyễn An");
        Report report = new Report();
        report.setId(UUID.randomUUID());
        report.setTargetType(ReportTargetType.FORUM_POST);
        report.setTargetId(UUID.randomUUID());
        report.setReason("SPAM");
        report.setReportedBy(reporter);
        report.setCreatedAt(Instant.parse("2026-12-05T02:00:00Z"));

        when(reportRepository.findLatestByStatusWithReporter(eq(ReportStatus.OPEN), any(PageRequest.class)))
                .thenReturn(List.of(report));

        AdminOverviewResponse response = service.getOverview();

        assertThat(response.counts()).isEqualTo(new AdminOverviewResponse.Counts(120L, 15L, 84L, 6L, 9L, 4L));
        assertThat(response.newAccounts7Days()).isEqualTo(4L);
        assertThat(response.registrationsByDay7d()).containsExactly(
                new AdminOverviewResponse.DailyRegistration("2026-11-29", 1L),
                new AdminOverviewResponse.DailyRegistration("2026-11-30", 0L),
                new AdminOverviewResponse.DailyRegistration("2026-12-01", 0L),
                new AdminOverviewResponse.DailyRegistration("2026-12-02", 0L),
                new AdminOverviewResponse.DailyRegistration("2026-12-03", 1L),
                new AdminOverviewResponse.DailyRegistration("2026-12-04", 0L),
                new AdminOverviewResponse.DailyRegistration("2026-12-05", 2L));
        assertThat(response.latestPendingReports()).hasSize(1);
        assertThat(response.latestPendingReports().get(0).reporterName()).isEqualTo("Nguyễn An");
    }
}
