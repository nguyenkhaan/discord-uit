package com.cloudian.backend.modules.document;

import java.util.Locale;
import java.util.Optional;

import com.cloudian.backend.models.Media;
import com.cloudian.backend.services.StorageService.StorageObjectMetadata;

public final class DocumentUploadIntegrityValidator {

    private static final byte[] PDF_SIGNATURE = {'%', 'P', 'D', 'F', '-'};
    private static final byte[] OFFICE_SIGNATURE = {'P', 'K', 3, 4};

    private DocumentUploadIntegrityValidator() {
    }

    public static Optional<String> findMetadataFailure(Media media, StorageObjectMetadata metadata) {
        if (metadata.size() != media.getSizeBytes()) {
            return Optional.of("The uploaded object size does not match the declaration.");
        }
        if (media.getMimeType() == null || !media.getMimeType().equalsIgnoreCase(metadata.contentType())) {
            return Optional.of("The uploaded object MIME type does not match the declaration.");
        }

        String extension = extensionOf(media.getFileName());
        if ("pdf".equals(extension) && !startsWith(metadata.prefix(), PDF_SIGNATURE)) {
            return Optional.of("The uploaded PDF signature is invalid.");
        }
        if (("docx".equals(extension) || "pptx".equals(extension))
                && !startsWith(metadata.prefix(), OFFICE_SIGNATURE)) {
            return Optional.of("The uploaded Office document signature is invalid.");
        }
        return Optional.empty();
    }

    public static Optional<String> findStoredObjectFailure(Media media, StorageObjectMetadata metadata) {
        Optional<String> metadataFailure = findMetadataFailure(media, metadata);
        if (metadataFailure.isPresent()) {
            return metadataFailure;
        }
        if (normalizeEtag(media.getVerifiedEtag()).isEmpty()
                || !normalizeEtag(media.getVerifiedEtag()).equals(normalizeEtag(metadata.etag()))) {
            return Optional.of("The stored object changed after upload verification.");
        }
        return Optional.empty();
    }

    private static String extensionOf(String fileName) {
        if (fileName == null) {
            return "";
        }
        int dot = fileName.lastIndexOf('.');
        return dot < 0 ? "" : fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private static String normalizeEtag(String etag) {
        return etag == null ? "" : etag.strip().replace("\"", "").toLowerCase(Locale.ROOT);
    }

    private static boolean startsWith(byte[] value, byte[] prefix) {
        if (value == null || value.length < prefix.length) {
            return false;
        }
        for (int index = 0; index < prefix.length; index++) {
            if (value[index] != prefix[index]) {
                return false;
            }
        }
        return true;
    }
}
