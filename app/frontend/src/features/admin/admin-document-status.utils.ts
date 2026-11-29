import type { AdminTone } from '@/features/admin/admin.type';
import type {
    DocumentAdminStatus,
    DocumentSubmission,
} from '@/features/documents/document.type';

export type DocumentCurrentStatus = DocumentAdminStatus | 'PENDING_PROCESSING';

export const DOCUMENT_STATUS_LABELS: Record<DocumentCurrentStatus, string> = {
    PENDING_PROCESSING: 'Đang xử lý',
    PENDING_REVIEW: 'Chờ duyệt',
    APPROVED: 'Đã duyệt và công khai',
    REJECTED: 'Bị từ chối',
    REMOVED: 'Đã gỡ khỏi thư viện',
};

export const DOCUMENT_STATUS_DESCRIPTIONS: Record<DocumentAdminStatus, string> =
    {
        PENDING_REVIEW: 'Ẩn khỏi thư viện, đưa về hàng chờ duyệt.',
        APPROVED: 'Hiển thị công khai trong thư viện.',
        REJECTED: 'Ẩn khỏi thư viện, người gửi có thể gửi lại.',
        REMOVED: 'Gỡ khỏi thư viện công khai.',
    };

const ASSIGNABLE_STATUSES: DocumentAdminStatus[] = [
    'PENDING_REVIEW',
    'APPROVED',
    'REJECTED',
    'REMOVED',
];

type StatusSource = Pick<
    DocumentSubmission,
    'visibilityStatus' | 'submissionStatus'
>;

export function getCurrentDocumentStatus(
    submission: StatusSource
): DocumentCurrentStatus {
    if (submission.visibilityStatus === 'REMOVED') return 'REMOVED';
    return submission.submissionStatus;
}

export function getAssignableDocumentStatuses(
    current: DocumentCurrentStatus
): DocumentAdminStatus[] {
    return ASSIGNABLE_STATUSES.filter((status) => status !== current);
}

export function getDocumentStatusTone(status: DocumentCurrentStatus): AdminTone {
    if (status === 'APPROVED') return 'success';
    if (status === 'REJECTED' || status === 'REMOVED') return 'danger';
    return 'warning';
}

interface StatusChangeCheck {
    submission: Pick<
        DocumentSubmission,
        'visibilityStatus' | 'submissionStatus' | 'mediaStatus' | 'collectionSlugs'
    >;
    target: DocumentAdminStatus | null;
    reason: string;
    hasUnsavedTaxonomyChanges: boolean;
}

/** Lý do chưa thể lưu thay đổi trạng thái, hoặc null khi đã hợp lệ. */
export function getStatusChangeBlocker({
    submission,
    target,
    reason,
    hasUnsavedTaxonomyChanges,
}: StatusChangeCheck): string | null {
    if (!target) return 'Chọn trạng thái mới cho tài liệu.';
    if (target === getCurrentDocumentStatus(submission)) {
        return 'Tài liệu đang ở trạng thái này.';
    }
    if (
        (target === 'APPROVED' || target === 'PENDING_REVIEW') &&
        submission.mediaStatus !== 'READY'
    ) {
        return 'File chưa qua kiểm tra nên chưa thể chuyển sang trạng thái này.';
    }
    if (target === 'APPROVED' && hasUnsavedTaxonomyChanges) {
        return 'Lưu collection và tag trước khi duyệt tài liệu.';
    }
    if (target === 'APPROVED' && submission.collectionSlugs.length === 0) {
        return 'Gán ít nhất một collection trước khi duyệt tài liệu.';
    }
    if (!reason.trim()) return 'Nhập lý do thay đổi để thông báo cho người gửi.';
    return null;
}
