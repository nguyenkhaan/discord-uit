export type ReportTargetType =
    | 'USER_ACCOUNT'
    | 'SERVER'
    | 'CHAT_MESSAGE'
    | 'DOCUMENT'
    | 'FORUM_POST'
    | 'COMMENT'
    | 'CALL_BEHAVIOR';

export type ReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface CreateReportRequest {
    targetType: ReportTargetType;
    targetId: string;
    reason: string;
    description?: string;
}

export interface ReportCreatedResponse {
    id: string;
    targetType: ReportTargetType;
    targetId: string;
    status: ReportStatus;
    createdAt: string;
}

export interface ReportEvidenceSnapshot {
    title: string | null;
    excerpt: string | null;
    authorDisplayName: string | null;
    anonymous: boolean;
    authorUserId: string | null;
}

export interface AdminReportResponse {
    id: string;
    targetType: ReportTargetType;
    targetId: string;
    reason: string;
    description: string | null;
    status: ReportStatus;
    resolution: string | null;
    reporterUserId: string | null;
    reporterName: string | null;
    reporterAvatarUrl: string | null;
    duplicateCount: number;
    evidence: ReportEvidenceSnapshot | null;
    createdAt: string;
    resolvedAt: string | null;
}

export interface AdminReportPageResponse {
    items: AdminReportResponse[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    openCount: number;
    inReviewCount: number;
}

export interface AdminReportListParams {
    status?: ReportStatus;
    targetType?: ReportTargetType;
    q?: string;
    page?: number;
    size?: number;
}

export interface UpdateReportRequest {
    status: ReportStatus;
    resolution?: string;
}

export interface RemoveReportedContentRequest {
    reason: string;
}

export const REPORT_REASON_OPTIONS = [
    { value: 'SPAM', label: 'Spam hoặc quảng cáo' },
    { value: 'HARASSMENT', label: 'Quấy rối hoặc ngôn từ thù ghét' },
    { value: 'COPYRIGHT', label: 'Vi phạm bản quyền' },
    { value: 'MISINFORMATION', label: 'Thông tin sai lệch' },
    { value: 'INAPPROPRIATE', label: 'Nội dung không phù hợp' },
    { value: 'OTHER', label: 'Lý do khác' },
] as const;

export const REPORT_REASON_LABELS: Record<string, string> = Object.fromEntries(
    REPORT_REASON_OPTIONS.map((item) => [item.value, item.label])
);

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
    DOCUMENT: 'Tài liệu',
    FORUM_POST: 'Bài diễn đàn',
    COMMENT: 'Bình luận',
    SERVER: 'Server',
    CHAT_MESSAGE: 'Tin nhắn',
    USER_ACCOUNT: 'Tài khoản',
    CALL_BEHAVIOR: 'Cuộc gọi',
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
    OPEN: 'Chờ xử lý',
    IN_REVIEW: 'Đang xem xét',
    RESOLVED: 'Đã xử lý',
    DISMISSED: 'Đã bỏ qua',
};
