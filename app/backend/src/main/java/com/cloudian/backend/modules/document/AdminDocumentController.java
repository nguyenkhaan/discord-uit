package com.cloudian.backend.modules.document;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.document.dto.DocumentPreviewResponse;
import com.cloudian.backend.modules.document.dto.DocumentReviewRequest;
import com.cloudian.backend.modules.document.dto.DocumentStatusUpdateRequest;
import com.cloudian.backend.modules.document.dto.DocumentSubmissionResponse;
import com.cloudian.backend.modules.document.dto.DocumentTaxonomyResponse;
import com.cloudian.backend.modules.document.dto.DocumentTaxonomyUpdateRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadResponse;
import com.cloudian.backend.modules.document.dto.DocumentRemovalRequest;
import com.cloudian.backend.modules.document.dto.ClassificationReviewResponse;
import com.cloudian.backend.modules.document.dto.ClassificationRetryResponse;
import com.cloudian.backend.modules.document.messaging.ClassificationEventWriter;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/documents")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDocumentController {

    private final DocumentService documentService;
    private final ClassificationResultService classificationResultService;
    private final ClassificationEventWriter classificationEventWriter;

    @GetMapping("/submissions")
    public List<DocumentSubmissionResponse> listSubmissions() {
        return documentService.listAdminSubmissions();
    }

    @GetMapping("/submissions/{submissionId}/preview-url")
    public DocumentPreviewResponse preview(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("submissionId") UUID submissionId) {
        return documentService.previewSubmission(principal.getUserId(), submissionId);
    }

    @GetMapping("/submissions/{submissionId}/classification")
    public ClassificationReviewResponse classification(@PathVariable("submissionId") UUID submissionId) {
        return classificationResultService.getAdminClassification(submissionId);
    }

    @PostMapping("/submissions/{submissionId}/classification/retry")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ClassificationRetryResponse retryClassification(@PathVariable("submissionId") UUID submissionId) {
        return ClassificationRetryResponse.from(classificationEventWriter.retry(submissionId));
    }

    @PostMapping("/submissions/{submissionId}/classification/trigger")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ClassificationRetryResponse triggerClassification(@PathVariable("submissionId") UUID submissionId) {
        return ClassificationRetryResponse.from(classificationEventWriter.trigger(submissionId));
    }

    @PostMapping("/submissions/{submissionId}/classification/cancel")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ClassificationRetryResponse cancelClassification(@PathVariable("submissionId") UUID submissionId) {
        return ClassificationRetryResponse.from(classificationEventWriter.cancel(submissionId));
    }

    @PostMapping("/submissions/{submissionId}/review")
    public DocumentUploadResponse review(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("submissionId") UUID submissionId,
            @Valid @RequestBody DocumentReviewRequest request) {
        return documentService.review(principal.getUserId(), submissionId, request);
    }

    @PatchMapping("/submissions/{submissionId}/status")
    public DocumentSubmissionResponse updateStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("submissionId") UUID submissionId,
            @Valid @RequestBody DocumentStatusUpdateRequest request) {
        return documentService.updateStatus(principal.getUserId(), submissionId, request);
    }

    @PatchMapping("/{documentId}/taxonomy")
    public DocumentTaxonomyResponse updateTaxonomy(
            @PathVariable("documentId") UUID documentId,
            @Valid @RequestBody DocumentTaxonomyUpdateRequest request) {
        return documentService.updateTaxonomy(documentId, request);
    }

    @PostMapping("/{documentId}/remove")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("documentId") UUID documentId,
            @Valid @RequestBody DocumentRemovalRequest request) {
        documentService.remove(principal.getUserId(), documentId, request);
    }
}
