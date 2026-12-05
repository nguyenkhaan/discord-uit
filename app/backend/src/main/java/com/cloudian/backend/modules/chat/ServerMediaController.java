package com.cloudian.backend.modules.chat;

import java.util.UUID;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.chat.dto.ServerMediaSummaryResponse;
import com.cloudian.backend.modules.chat.dto.ServerSharedLinkPageResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/servers/{serverId}")
@RequiredArgsConstructor
public class ServerMediaController {

    private final ChatHistorySearchService chatHistorySearchService;

    @GetMapping("/media-summary")
    @PreAuthorize("@serverAccess.isMember(#serverId)")
    public ServerMediaSummaryResponse getMediaSummary(@PathVariable("serverId") UUID serverId) {
        return chatHistorySearchService.getMediaSummary(serverId);
    }

    @GetMapping("/links")
    @PreAuthorize("@serverAccess.isMember(#serverId)")
    public ServerSharedLinkPageResponse listLinks(
            @PathVariable("serverId") UUID serverId,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return chatHistorySearchService.listLinks(serverId, page, size);
    }
}
