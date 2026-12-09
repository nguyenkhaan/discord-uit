package com.cloudian.backend.modules.document;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.cloudian.backend.modules.document.dto.PublicDocumentDownloadResponse;
import com.cloudian.backend.modules.document.dto.PublicDocumentResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/documents/public")
public class PublicDocumentController {

    private final PublicDocumentService publicDocumentService;

    @GetMapping
    public List<PublicDocumentResponse> search(
            @RequestParam(name = "query", required = false) String query,
            @RequestParam(name = "collectionSlug", required = false) String collectionSlug,
            @RequestParam(name = "tagSlug", required = false) String tagSlug,
            @RequestParam(name = "limit", required = false) Integer limit,
            @RequestParam(name = "sort", required = false) String sort) {
        return publicDocumentService.search(query, collectionSlug, tagSlug, limit, sort);
    }

    @GetMapping("/{slug}")
    public PublicDocumentResponse get(@PathVariable("slug") String slug) {
        return publicDocumentService.get(slug);
    }

    @GetMapping("/{slug}/download-url")
    public PublicDocumentDownloadResponse getDownloadUrl(@PathVariable("slug") String slug) {
        PublicDocumentDownloadTokenService.IssuedToken token = publicDocumentService.issueDownloadToken(slug);
        String downloadUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/documents/public/download/{token}")
                .buildAndExpand(token.value())
                .toUriString();
        return new PublicDocumentDownloadResponse(downloadUrl, token.expiresAt());
    }

    @GetMapping("/{slug}/preview-url")
    public PublicDocumentDownloadResponse getPreviewUrl(@PathVariable("slug") String slug) {
        var token = publicDocumentService.issueToken(slug, PublicDocumentDownloadTokenService.Purpose.PREVIEW);
        String previewUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/documents/public/preview/{token}")
                .buildAndExpand(token.value()).toUriString();
        return new PublicDocumentDownloadResponse(previewUrl, token.expiresAt());
    }

    @GetMapping("/download/{token}")
    public ResponseEntity<StreamingResponseBody> download(@PathVariable("token") String token) {
        return stream(publicDocumentService.openDownload(token), false);
    }

    @GetMapping("/preview/{token}")
    public ResponseEntity<StreamingResponseBody> preview(@PathVariable("token") String token) {
        return stream(publicDocumentService.openPreview(token), true);
    }

    private ResponseEntity<StreamingResponseBody> stream(PublicDocumentService.PublicDownloadContent content, boolean inline) {
        StreamingResponseBody body = output -> {
            try (var input = content.stream()) {
                input.transferTo(output);
            } catch (IOException exception) {
                throw new IllegalStateException("Could not stream the document download.", exception);
            }
        };
        try {
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(content.mimeType()))
                    .contentLength(content.sizeBytes())
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                                    .filename(content.fileName(), StandardCharsets.UTF_8).build()
                                    .toString())
                    .cacheControl(CacheControl.noStore())
                    .body(body);
        } catch (RuntimeException exception) {
            // The body never runs, so it never closes the stream.
            try {
                content.stream().close();
            } catch (IOException closeException) {
                exception.addSuppressed(closeException);
            }
            throw exception;
        }
    }
}
