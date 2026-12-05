package com.cloudian.backend.modules.user.dto;

import java.util.UUID;

import com.cloudian.backend.models.UserAccount;

/** Minimal public profile returned when looking a user up by exact email (e.g. to send a direct invite). */
public record UserLookupResponse(
        UUID userId,
        String fullName,
        String email,
        String avatarUrl
) {

    public UserLookupResponse(UUID userId, String fullName, String email) {
        this(userId, fullName, email, null);
    }

    public static UserLookupResponse from(UserAccount user) {
        return from(user, null);
    }

    public static UserLookupResponse from(UserAccount user, String avatarUrl) {
        return new UserLookupResponse(user.getId(), user.getFullName(), user.getEmail(), avatarUrl);
    }
}
