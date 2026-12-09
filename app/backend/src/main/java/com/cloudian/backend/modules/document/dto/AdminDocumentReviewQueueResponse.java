package com.cloudian.backend.modules.document.dto;

import java.util.UUID;

/**
 * Where a submission sits in the pending-review queue (newest first).
 * position is 1-based and null when the submission is not queued; nextSubmissionId then
 * points to the first queued submission.
 */
public record AdminDocumentReviewQueueResponse(
        Integer position,
        int total,
        UUID previousSubmissionId,
        UUID nextSubmissionId) {
}
