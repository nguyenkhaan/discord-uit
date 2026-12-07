package com.cloudian.backend.modules.forum;

import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloudian.backend.exceptions.ApiException;
import com.cloudian.backend.models.AnonymousAlias;
import com.cloudian.backend.models.AuditLog;
import com.cloudian.backend.models.Comment;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.models.UserAccount;
import com.cloudian.backend.modules.forum.dto.ForumIdentityRevealRequest;
import com.cloudian.backend.modules.forum.dto.ForumIdentityRevealResponse;
import com.cloudian.backend.modules.forum.dto.ForumIdentityTargetType;
import com.cloudian.backend.repositories.AnonymousAliasRepository;
import com.cloudian.backend.repositories.AuditLogRepository;
import com.cloudian.backend.repositories.CommentRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

/** Admin xem danh tính tác giả ẩn danh; luôn ghi audit_log trước khi trả kết quả */
@Service
@RequiredArgsConstructor
public class ForumIdentityRevealService {

    static final String AUDIT_ACTION = "FORUM_IDENTITY_REVEAL";
    static final int MAX_PURPOSE_LENGTH = 500;
    private static final Duration AUDIT_RETENTION = Duration.ofDays(365);

    private final ForumPostRepository postRepository;
    private final CommentRepository commentRepository;
    private final AnonymousAliasRepository aliasRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserAccountRepository userAccountRepository;
    private final JsonMapper jsonMapper;

    @Transactional
    public ForumIdentityRevealResponse reveal(UUID adminUserId, ForumIdentityRevealRequest request) {
        String purpose = normalizePurpose(request.purpose());
        Target target = switch (request.targetType()) {
            case FORUM_POST -> postTarget(request.targetId());
            case COMMENT -> commentTarget(request.targetId());
        };
        String alias = aliasRepository.findByForumPost_IdAndUser_Id(target.postId(), target.author().getId())
                .map(AnonymousAlias::getDisplayAlias)
                .orElse(null);

        // Ghi và flush nhật ký trước; lỗi ở đây thì không trả danh tính
        Instant revealedAt = Instant.now();
        AuditLog audit = new AuditLog();
        audit.setActorAdmin(userAccountRepository.getReferenceById(adminUserId));
        audit.setAction(AUDIT_ACTION);
        audit.setTargetType(request.targetType().name());
        audit.setTargetId(request.targetId());
        audit.setPurpose(purpose);
        audit.setOccurredAt(revealedAt);
        audit.setRetainUntil(revealedAt.plus(AUDIT_RETENTION));
        audit.setMetadata(metadata(target.postId(), alias));
        auditLogRepository.saveAndFlush(audit);

        UserAccount author = target.author();
        return new ForumIdentityRevealResponse(
                request.targetType(),
                request.targetId(),
                target.postId(),
                alias,
                author.getId(),
                author.getFullName(),
                author.getEmail(),
                revealedAt);
    }

    private Target postTarget(UUID postId) {
        ForumPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Post not found."));
        if (!post.isAnonymous()) {
            throw notAnonymous();
        }
        return new Target(post.getId(), post.getAuthor());
    }

    private Target commentTarget(UUID commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Comment not found."));
        if (!comment.isAnonymous()) {
            throw notAnonymous();
        }
        return new Target(comment.getForumPost().getId(), comment.getAuthor());
    }

    private String metadata(UUID postId, String alias) {
        Map<String, Object> values = new LinkedHashMap<>();
        values.put("postId", postId);
        values.put("alias", alias);
        return jsonMapper.writeValueAsString(values);
    }

    private static String normalizePurpose(String purpose) {
        String value = purpose == null ? "" : purpose.trim();
        if (value.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Purpose is required.");
        }
        if (value.length() > MAX_PURPOSE_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Purpose is too long.");
        }
        return value;
    }

    private static ApiException notAnonymous() {
        return new ApiException(HttpStatus.BAD_REQUEST, "Target is not anonymous.");
    }

    private record Target(UUID postId, UserAccount author) {
    }
}
