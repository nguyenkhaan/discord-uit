package com.cloudian.backend.modules.realtime;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.commons.enums.AccountStatus;
import com.cloudian.backend.filters.JwtRequestFilter;
import com.cloudian.backend.modules.realtime.dto.RealtimeSessionResponse;
import com.cloudian.backend.modules.realtime.dto.RealtimeServerAuthorizationResponse;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageRequest;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageResponse;
import com.cloudian.backend.repositories.ServerMembershipRepository;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/internal/realtime")
public class RealtimeInternalController {

    private final RealtimeAuthorizationService authorizationService;
    private final RealtimeChatMessageService messageService;
    private final ServerMembershipRepository serverMembershipRepository;

    public RealtimeInternalController(
            RealtimeAuthorizationService authorizationService,
            RealtimeChatMessageService messageService) {
        this(authorizationService, messageService, null);
    }

    @Autowired
    public RealtimeInternalController(
            RealtimeAuthorizationService authorizationService,
            RealtimeChatMessageService messageService,
            ServerMembershipRepository serverMembershipRepository) {
        this.authorizationService = authorizationService;
        this.messageService = messageService;
        this.serverMembershipRepository = serverMembershipRepository;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of(
            "status", "UP",
            "message", "Cloudian 💙 Cloud", 
            "service", "spring-backend");
    }
    @PostMapping("/session/validate")
    public RealtimeSessionResponse validateSession(
        @AuthenticationPrincipal  CustomUserDetails userDetails, 
        @RequestAttribute (
            JwtRequestFilter.AUTHENTICATED_SESSION_ID_ATTRIBUTE 
        ) UUID sessionId 
    ) {
        return new RealtimeSessionResponse(
            userDetails.getUserId(),
            sessionId, 
            AccountStatus.ACTIVE
        );
    }

    @GetMapping("/me/servers")
    public Map<String, List<UUID>> myServers(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<UUID> serverIds = serverMembershipRepository == null
                ? List.of()
                : serverMembershipRepository.findActiveByUserId(userDetails.getUserId()).stream()
                        .map(membership -> membership.getServer().getId())
                        .toList();
        return Map.of("serverIds", serverIds);
    }

    @PostMapping("/servers/{serverId}/authorize")
    public RealtimeServerAuthorizationResponse authorizeServer(
            @PathVariable("serverId") UUID serverId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return authorizationService.authorizeServer(
                serverId,
                userDetails.getUserId());
    }

    @PostMapping("/servers/{serverId}/messages")
    public RealtimeChatMessageResponse createChatMessage(
            @PathVariable("serverId") UUID serverId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody RealtimeChatMessageRequest request) {
        return messageService.createOrGet(
                serverId,
                userDetails.getUserId(),
                request);
    }
}
