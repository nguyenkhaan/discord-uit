package com.cloudian.backend.modules.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.repositories.UserAccountRepository;
import com.cloudian.backend.services.ImageUploadService;
import com.cloudian.backend.services.StorageService;

class UserLookupServiceTests {

    private UserAccountRepository userAccountRepository;
    private UserService userService;

    @BeforeEach
    void setUp() {
        userAccountRepository = mock(UserAccountRepository.class);
        userService = new UserService(
                userAccountRepository,
                mock(ImageUploadService.class),
                mock(StorageService.class));
    }

    @Test
    void findsActiveUserByNormalizedEmail() {
        UserAccount user = user(AccountStatus.ACTIVE);
        when(userAccountRepository.findByEmail("bob@gmail.com")).thenReturn(Optional.of(user));

        var response = userService.lookupByEmail("  Bob@Gmail.COM ");

        assertThat(response.userId()).isEqualTo(user.getId());
        assertThat(response.fullName()).isEqualTo("Bob");
        assertThat(response.email()).isEqualTo("bob@gmail.com");
    }

    @Test
    void reportsUnverifiedAccountAsNotFound() {
        when(userAccountRepository.findByEmail("bob@gmail.com"))
                .thenReturn(Optional.of(user(AccountStatus.UNVERIFIED)));

        assertThatThrownBy(() -> userService.lookupByEmail("bob@gmail.com"))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void reportsUnknownEmailAsNotFound() {
        when(userAccountRepository.findByEmail("nobody@gmail.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.lookupByEmail("nobody@gmail.com"))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void rejectsBlankEmailWithoutQuerying() {
        assertThatThrownBy(() -> userService.lookupByEmail("   "))
                .isInstanceOfSatisfying(ApiException.class, exception ->
                        assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(userAccountRepository, never()).findByEmail(anyString());
    }

    @Test
    void updatesEditableProfileFieldsAndClearsBlankOptionalValues() {
        UserAccount user = user(AccountStatus.ACTIVE);
        user.setDisplayName("Bob B");
        user.setPhoneNumber("+84987654321");
        when(userAccountRepository.findById(user.getId())).thenReturn(Optional.of(user));
        when(userAccountRepository.saveAndFlush(user)).thenReturn(user);

        var response = userService.updateMe(user.getId(), new com.cloudian.backend.modules.user.dto.UpdateMeRequest(
                "  Bob Nguyen  ", "  bob  ", "", "  Information Technology ", " K2024 ",
                "  Hello UIT  "));

        assertThat(user.getFullName()).isEqualTo("Bob Nguyen");
        assertThat(user.getDisplayName()).isEqualTo("bob");
        assertThat(user.getPhoneNumber()).isNull();
        assertThat(user.getFaculty()).isEqualTo("Information Technology");
        assertThat(user.getCohort()).isEqualTo("K2024");
        assertThat(user.getBio()).isEqualTo("Hello UIT");
        assertThat(response.displayName()).isEqualTo("bob");
        assertThat(response.phoneNumber()).isNull();
    }

    private static UserAccount user(AccountStatus status) {
        UserAccount user = new UserAccount();
        user.setId(UUID.randomUUID());
        user.setEmail("bob@gmail.com");
        user.setFullName("Bob");
        user.setAccountStatus(status);
        return user;
    }
}
