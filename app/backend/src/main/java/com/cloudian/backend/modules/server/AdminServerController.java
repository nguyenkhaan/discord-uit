package com.cloudian.backend.modules.server;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;

import com.cloudian.backend.commons.enums.ServerStatus;
import com.cloudian.backend.modules.server.dto.AdminServerPageResponse;
import com.cloudian.backend.modules.server.dto.AdminServerResponse;
import com.cloudian.backend.modules.server.dto.AdminUpdateServerStatusRequest;
import com.cloudian.backend.modules.server.dto.DeleteServerRequest;
import com.cloudian.backend.security.CustomUserDetails;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/servers")
public class AdminServerController {

    private final ServerService serverService;
    private final AdminServerService adminServerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public AdminServerPageResponse listServers(
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(name = "status", required = false) ServerStatus status,
            @RequestParam(name = "sort", defaultValue = "MOST_MEMBERS") String sort,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return adminServerService.listServers(query, status, sort, page, size);
    }

    @PatchMapping("/{serverId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminServerResponse updateServerStatus(
            @PathVariable("serverId") UUID serverId,
            @Valid @RequestBody AdminUpdateServerStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return adminServerService.updateServerStatus(principal.getUserId(), serverId, request);
    }

    @DeleteMapping("/{serverId}/members/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void kickMember(
            @PathVariable("serverId") UUID serverId,
            @PathVariable("userId") UUID userId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        serverService.adminKickMember(
                serverId,
                principal.getUserId(),
                userId);
    }

    @DeleteMapping("/{serverId}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteServer(
            @PathVariable("serverId") UUID serverId,
            @Valid @RequestBody DeleteServerRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        serverService.adminDeleteServer(
                serverId,
                principal.getUserId(),
                request);
    }
}
