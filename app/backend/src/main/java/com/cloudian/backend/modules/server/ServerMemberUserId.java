package com.cloudian.backend.modules.server;

import java.util.UUID;

public record ServerMemberUserId(
        UUID serverId,
        UUID userId
) {
}
