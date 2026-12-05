package com.cloudian.backend.modules.user;

import java.util.UUID;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.commons.enums.AccountType;
import com.cloudian.backend.commons.enums.SystemRole;
import com.cloudian.backend.modules.user.dto.AdminAccountPageResponse;
import com.cloudian.backend.modules.user.dto.AdminAccountResponse;
import com.cloudian.backend.modules.user.dto.UpdateAccountStatusRequest;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/accounts")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAccountController {

    private final AdminAccountService adminAccountService;

    @GetMapping
    public AdminAccountPageResponse listAccounts(
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(name = "role", required = false) SystemRole role,
            @RequestParam(name = "accountType", required = false) AccountType accountType,
            @RequestParam(name = "status", required = false) AccountStatus status,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return adminAccountService.listAccounts(query, role, accountType, status, page, size);
    }

    @PatchMapping("/{userId}/status")
    public AdminAccountResponse updateAccountStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("userId") UUID userId,
            @Valid @RequestBody UpdateAccountStatusRequest request) {
        return adminAccountService.updateAccountStatus(principal.getUserId(), userId, request);
    }
}
