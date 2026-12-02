package com.cloudian.backend.modules.document.dto;

/**
 * Status an admin can assign to a document; combines the submission review state with library visibility.
 */
public enum DocumentAdminStatus {
    PENDING_REVIEW,
    APPROVED,
    REJECTED,
    REMOVED
}
