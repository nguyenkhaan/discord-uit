import type { DocumentCurrentStatus } from '@/features/admin/admin-document-status.utils';
import type { DocumentSubmission } from '@/features/documents/document.type';

/** Tab trạng thái của M05; `ALL` = Tất cả, `REMOVED` = tài liệu đã bị gỡ. */
export const DOCUMENT_LIST_TABS = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'PENDING_PROCESSING', label: 'Đang xử lý' },
    { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
    { value: 'APPROVED', label: 'Đã duyệt' },
    { value: 'REJECTED', label: 'Từ chối' },
    { value: 'REMOVED', label: 'Đã gỡ' },
] as const;

export type DocumentListTab = (typeof DOCUMENT_LIST_TABS)[number]['value'];

/** Đọc tab từ `?status=`; giá trị lạ là `ALL`. */
export function parseDocumentListTab(value: string | null): DocumentListTab {
    return (
        DOCUMENT_LIST_TABS.find((tab) => tab.value === value)?.value ?? 'ALL'
    );
}

/**
 * Tài liệu đã bị gỡ chỉ thuộc tab "Đã gỡ", không lẫn vào tab theo trạng thái
 * duyệt (cùng quy tắc với cột Trạng thái).
 */
export function matchesDocumentListTab(
    item: DocumentSubmission,
    tab: DocumentListTab
): boolean {
    if (tab === 'ALL') return true;
    if (tab === 'REMOVED') return item.visibilityStatus === 'REMOVED';
    return item.visibilityStatus !== 'REMOVED' && item.submissionStatus === tab;
}

export function countDocumentListTab(
    items: readonly DocumentSubmission[],
    tab: DocumentListTab
): number {
    return items.filter((item) => matchesDocumentListTab(item, tab)).length;
}

/** Tài liệu chờ duyệt từ 3 ngày trở lên được tô màu cảnh báo ở cột "Đã gửi". */
const LONG_PENDING_MS = 3 * 24 * 60 * 60 * 1000;

export function isLongPending(
    item: Pick<DocumentSubmission, 'submissionStatus' | 'submittedAt'>,
    now: number = Date.now()
): boolean {
    const submitted = Date.parse(item.submittedAt);
    return (
        item.submissionStatus === 'PENDING_REVIEW' &&
        !Number.isNaN(submitted) &&
        now - submitted >= LONG_PENDING_MS
    );
}

/** Nhãn ngắn và tone của pill trạng thái trong bảng M05. */
export const DOCUMENT_LIST_STATUS: Record<
    DocumentCurrentStatus,
    { label: string; tone: 'warn' | 'info' | 'pos' | 'neg' | 'neutral' }
> = {
    PENDING_PROCESSING: { label: 'Đang xử lý', tone: 'info' },
    PENDING_REVIEW: { label: 'Chờ duyệt', tone: 'warn' },
    APPROVED: { label: 'Đã duyệt', tone: 'pos' },
    REJECTED: { label: 'Từ chối', tone: 'neg' },
    REMOVED: { label: 'Đã gỡ', tone: 'neutral' },
};
