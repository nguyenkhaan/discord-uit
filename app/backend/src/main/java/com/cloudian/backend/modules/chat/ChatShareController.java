package com.cloudian.backend.modules.chat;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.chat.dto.ChatShareRequest;
import com.cloudian.backend.modules.realtime.dto.RealtimeChatMessageResponse;
import com.cloudian.backend.security.CustomUserDetails;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/servers/{serverId}/messages/shares")
@RequiredArgsConstructor
public class ChatShareController {

    private final ChatShareService shareService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RealtimeChatMessageResponse share(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable("serverId") UUID serverId,
            @Valid @RequestBody ChatShareRequest request) {
        return shareService.share(serverId, principal.getUserId(), request);
    }
}
