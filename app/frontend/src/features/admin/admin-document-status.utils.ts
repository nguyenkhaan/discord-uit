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

interface DocumentEditCheck {
    submission: Pick<
        DocumentSubmission,
        'visibilityStatus' | 'submissionStatus' | 'mediaStatus'
    >;
    collectionSlugs: string[];
    hasTaxonomyChanges: boolean;
    /** Tên công khai đã đổi; undefined khi không xét. */
    title?: { changed: boolean; value: string };
    target: DocumentAdminStatus | null;
    reason: string;
}

/**
 * Lý do chưa thể lưu chỉnh sửa, hoặc null khi hợp lệ.
 * Collection được kiểm tra theo lựa chọn trên form vì taxonomy và trạng thái được lưu cùng lúc.
 */
export function getDocumentEditBlocker({
    submission,
    collectionSlugs,
    hasTaxonomyChanges,
    title,
    target,
    reason,
}: DocumentEditCheck): string | null {
    if (!target && !hasTaxonomyChanges && !title?.changed) {
        return 'Chưa có thay đổi nào.';
    }
    if (title?.changed && !title.value.trim()) {
        return 'Tên công khai không được để trống.';
    }
    const current = getCurrentDocumentStatus(submission);
    if (target === current) return 'Tài liệu đang ở trạng thái này.';
    if (
        (target === 'APPROVED' || target === 'PENDING_REVIEW') &&
        submission.mediaStatus !== 'READY'
    ) {
        return 'File chưa qua kiểm tra nên chưa thể chuyển sang trạng thái này.';
    }
    const willBePublic =
        target === 'APPROVED' || (target === null && current === 'APPROVED');
    if (willBePublic && collectionSlugs.length === 0) {
        return 'Tài liệu công khai cần ít nhất một collection.';
    }
    if (target && !reason.trim()) {
        return 'Nhập lý do thay đổi trạng thái để thông báo cho người gửi.';
    }
    return null;
}
