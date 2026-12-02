package com.cloudian.backend.modules.document;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.cloudian.backend.exceptions.ApiException;

@Service
public class PublicDocumentDownloadTokenService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final byte[] signingKey;
    private final Duration ttl;

    public PublicDocumentDownloadTokenService(
            @Value("${app.jwt.refresh-secret}") String signingSecret,
            @Value("${app.documents.download-link-ttl:PT5M}") Duration ttl) {
        this.signingKey = signingSecret.getBytes(StandardCharsets.UTF_8);
        this.ttl = ttl;
    }

    public IssuedToken issue(UUID documentId) {
        Instant expiresAt = Instant.now().plus(ttl);
        String payload = documentId + ":" + expiresAt.getEpochSecond();
        byte[] payloadBytes = payload.getBytes(StandardCharsets.UTF_8);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(payloadBytes)
                + "."
                + Base64.getUrlEncoder().withoutPadding().encodeToString(sign(payloadBytes));
        return new IssuedToken(token, expiresAt);
    }

    public UUID verify(String token) {
        try {
            String[] parts = token == null ? new String[0] : token.split("\\.", -1);
            if (parts.length != 2) {
                throw invalidToken();
            }
            byte[] payload = Base64.getUrlDecoder().decode(parts[0]);
            byte[] signature = Base64.getUrlDecoder().decode(parts[1]);
            if (!MessageDigest.isEqual(sign(payload), signature)) {
                throw invalidToken();
            }
            String[] fields = new String(payload, StandardCharsets.UTF_8).split(":", -1);
            if (fields.length != 2 || Long.parseLong(fields[1]) <= Instant.now().getEpochSecond()) {
                throw invalidToken();
            }
            return UUID.fromString(fields[0]);
        } catch (ApiException exception) {
            throw exception;
        } catch (RuntimeException exception) {
            throw invalidToken();
        }
    }

    private byte[] sign(byte[] payload) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(signingKey, HMAC_ALGORITHM));
            return mac.doFinal(payload);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not sign public document download token.", exception);
        }
    }

    private static ApiException invalidToken() {
        return new ApiException(HttpStatus.NOT_FOUND, "The document download link is invalid or expired.");
    }

    public record IssuedToken(String value, Instant expiresAt) {
    }
}
