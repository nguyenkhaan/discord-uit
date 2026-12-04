package com.cloudian.backend.modules.document;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.document.dto.MyDocumentListRequest;
import com.cloudian.backend.modules.document.dto.MyDocumentPageResponse;
import com.cloudian.backend.modules.document.dto.MyDocumentResponse;
import com.cloudian.backend.modules.document.dto.UpdateMyDocumentRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/me/documents")
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class MyDocumentController {

    private final MyDocumentService myDocumentService;

    @GetMapping
    public MyDocumentPageResponse listMyDocuments(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @ModelAttribute MyDocumentListRequest request) {
        return myDocumentService.listMyDocuments(principal.getUserId(), request);
    }

    @PatchMapping("/{documentId}")
    public MyDocumentResponse updateMyDocument(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable UUID documentId,
            @Valid @RequestBody UpdateMyDocumentRequest request) {
        return myDocumentService.updateMyDocument(principal.getUserId(), documentId, request);
    }

    @DeleteMapping("/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyDocument(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable UUID documentId) {
        myDocumentService.deleteMyDocument(principal.getUserId(), documentId);
    }
}
