package com.cloudian.backend.modules.document;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.document.dto.AdminDocumentReviewQueueResponse;
import com.cloudian.backend.modules.document.dto.AdminDocumentStatusCountsResponse;
import com.cloudian.backend.modules.document.dto.AdminDocumentSubmissionPageResponse;
import com.cloudian.backend.modules.document.dto.DocumentPreviewResponse;
import com.cloudian.backend.modules.document.dto.DocumentReviewRequest;
import com.cloudian.backend.modules.document.dto.DocumentAdminUpdateRequest;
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
    public AdminDocumentSubmissionPageResponse listSubmissions(
            @RequestParam(name = "status", defaultValue = "ALL") String status,
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(name = "collection", defaultValue = "") String collection,
            @RequestParam(name = "tag", defaultValue = "") String tag,
            @RequestParam(name = "sort", defaultValue = "newest") String sort,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return documentService.listAdminSubmissions(status, query, collection, tag, sort, page, size);
    }

    @GetMapping("/submissions/status-counts")
    public AdminDocumentStatusCountsResponse submissionStatusCounts() {
        return documentService.adminSubmissionStatusCounts();
    }

    /** Accepts a submission id or a document id (opens that document's latest submission). */
    @GetMapping("/submissions/{id}")
    public DocumentSubmissionResponse submission(@PathVariable("id") UUID id) {
        return documentService.getAdminSubmission(id);
    }

    @GetMapping("/submissions/{submissionId}/review-queue")
    public AdminDocumentReviewQueueResponse reviewQueue(@PathVariable("submissionId") UUID submissionId) {
        return documentService.adminReviewQueue(submissionId);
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

    @PatchMapping("/submissions/{submissionId}")
    public DocumentSubmissionResponse updateSubmission(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("submissionId") UUID submissionId,
            @Valid @RequestBody DocumentAdminUpdateRequest request) {
        return documentService.updateSubmission(principal.getUserId(), submissionId, request);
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
