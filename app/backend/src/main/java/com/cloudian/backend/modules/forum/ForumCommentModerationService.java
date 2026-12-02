package com.cloudian.backend.modules.forum;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.commons.enums.CommentStatus;
import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.Comment;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import lombok.RequiredArgsConstructor;

/** Admin gỡ bình luận vi phạm; bình luận thành khung "đã bị xoá", các trả lời vẫn giữ */
@Service
@RequiredArgsConstructor
public class ForumCommentModerationService {

    static final String AUDIT_ACTION = "FORUM_COMMENT_REMOVE";
    private static final int MAX_REASON_LENGTH = 1_000;
    private static final Duration AUDIT_RETENTION = Duration.ofDays(365);

    private final CommentRepository commentRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserAccountRepository userAccountRepository;

    @Transactional
    public void remove(UUID commentId, UUID adminUserId, String reason) {
        String normalizedReason = requireReason(reason);
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Comment not found."));
        if (comment.getDeletedAt() != null || comment.getStatus() != CommentStatus.VISIBLE) {
            throw new ApiException(HttpStatus.CONFLICT, "This comment was already removed.");
        }

        Instant now = Instant.now();
        comment.setStatus(CommentStatus.REMOVED);
        comment.setDeletedAt(now);
        commentRepository.saveAndFlush(comment);

        AuditLog audit = new AuditLog();
        audit.setActorAdmin(userAccountRepository.getReferenceById(adminUserId));
        audit.setAction(AUDIT_ACTION);
        audit.setTargetType("COMMENT");
        audit.setTargetId(commentId);
        audit.setPurpose(normalizedReason);
        audit.setOccurredAt(now);
        audit.setRetainUntil(now.plus(AUDIT_RETENTION));
        auditLogRepository.save(audit);
    }

    private static String requireReason(String reason) {
        String value = reason == null ? "" : reason.strip();
        if (value.isEmpty() || value.length() > MAX_REASON_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A reason is required.");
        }
        return value;
    }
}
