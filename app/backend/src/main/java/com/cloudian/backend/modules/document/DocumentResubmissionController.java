package com.cloudian.backend.modules.document;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.document.dto.DocumentUploadInitRequest;
import com.cloudian.backend.modules.document.dto.DocumentUploadInitResponse;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/documents")
public class DocumentResubmissionController {

    private final DocumentResubmissionService resubmissionService;

    @PostMapping(path = "/{documentId}/resubmit-init", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentUploadInitResponse init(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("documentId") UUID documentId,
            @Valid @RequestBody DocumentUploadInitRequest request) {
        return resubmissionService.init(principal.getUserId(), documentId, request);
    }
}
