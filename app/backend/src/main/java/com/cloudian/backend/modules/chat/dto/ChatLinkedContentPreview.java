package com.cloudian.backend.modules.chat.dto;

import java.util.UUID;

import com.cloudian.backend.commons.enums.MessageLinkType;

/**
 * Xem trước bài diễn đàn / tài liệu được chia sẻ, lấy lại mỗi lần đọc.
 * Nguồn đã bị gỡ thì available = false và không còn tiêu đề, nội dung.
 * Không có thông tin tác giả để không lộ danh tính bài ẩn danh.
 */
public record ChatLinkedContentPreview(
        MessageLinkType type,
        UUID id,
        String slug,
        String title,
        String excerpt,
        boolean available) {

    public static ChatLinkedContentPreview unavailable(MessageLinkType type, UUID id) {
        return new ChatLinkedContentPreview(type, id, null, null, null, false);
    }
}
