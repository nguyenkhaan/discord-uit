package com.cloudian.backend.modules.user.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * PATCH body for the current user's editable profile fields. A null field means
 * "leave unchanged"; an empty optional field clears the stored value.
 */
public record UpdateMeRequest(
        @Size(max = 100)
        @Pattern(regexp = ".*\\S.*", message = "must not be blank")
        String fullName,

        @Size(max = 50)
        String displayName,

        @Size(max = 24)
        @Pattern(regexp = "^$|^\\+?[0-9\\s().-]{8,24}$", message = "must be a valid phone number")
        String phoneNumber,

        @Size(max = 120)
        String faculty,

        @Size(max = 40)
        String cohort,

        @Size(max = 500)
        String bio
) {
}
