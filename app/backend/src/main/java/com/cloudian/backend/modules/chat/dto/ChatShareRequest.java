package com.cloudian.backend.modules.chat.dto;

import java.util.UUID;

import com.cloudian.backend.commons.enums.MessageLinkType;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Chia sẻ bài diễn đàn / tài liệu vào server, kèm lời nhắn tuỳ chọn */
public record ChatShareRequest(
        @NotNull UUID clientRequestId,
        @NotNull MessageLinkType contentType,
        @NotNull UUID contentId,
        @Size(max = 2_000) String contentText) {
}
