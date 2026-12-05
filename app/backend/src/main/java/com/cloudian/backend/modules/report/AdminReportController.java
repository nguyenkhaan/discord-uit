package com.cloudian.backend.modules.report;

import java.util.UUID;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.commons.enums.ReportStatus;
import com.cloudian.backend.commons.enums.ReportTargetType;
import com.cloudian.backend.modules.report.dto.AdminReportPageResponse;
import com.cloudian.backend.modules.report.dto.AdminReportResponse;
import com.cloudian.backend.modules.report.dto.RemoveReportedContentRequest;
import com.cloudian.backend.modules.report.dto.UpdateReportRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReportController {

    private final ReportService reportService;

    @GetMapping
    public AdminReportPageResponse listReports(
            @RequestParam(name = "status", required = false) ReportStatus status,
            @RequestParam(name = "targetType", required = false) ReportTargetType targetType,
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return reportService.listReports(status, targetType, query, page, size);
    }

    @GetMapping("/{reportId}")
    public AdminReportResponse getReport(@PathVariable("reportId") UUID reportId) {
        return reportService.getReport(reportId);
    }

    @PatchMapping("/{reportId}")
    public AdminReportResponse updateReport(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("reportId") UUID reportId,
            @Valid @RequestBody UpdateReportRequest request) {
        return reportService.updateReport(principal.getUserId(), reportId, request);
    }

    @PostMapping("/{reportId}/remove-content")
    public AdminReportResponse removeReportedContent(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("reportId") UUID reportId,
            @Valid @RequestBody RemoveReportedContentRequest request) {
        return reportService.removeReportedContent(principal.getUserId(), reportId, request);
    }
}
