package com.cloudian.backend.modules.forum.dto;

import java.util.List;

/**
 * Bình luận của bài, cũ đến mới.
 * mustCommentAnonymously: người xem đã ẩn danh trong bài nên bình luận sau cũng phải ẩn danh.
 */
public record ForumCommentListResponse(
        List<ForumCommentResponse> comments,
        long visibleCount,
        boolean mustCommentAnonymously) {
}
