package com.cloudian.backend.modules.report;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.report.dto.CreateReportRequest;
import com.cloudian.backend.modules.report.dto.ReportCreatedResponse;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/reports")
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReportCreatedResponse createReport(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody CreateReportRequest request) {
        return reportService.createReport(principal.getUserId(), request);
    }
}
