export type DocumentSubmissionStatus =
    'PENDING_PROCESSING' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export type MediaStatus =
    | 'QUARANTINED'
    | 'SCANNING'
    | 'READY'
    | 'REJECTED'
    | 'DELETED';

export type ClassificationRunStatus =
    | 'QUEUED'
    | 'RUNNING'
    | 'SUCCEEDED'
    | 'FAILED'
    | 'DEAD_LETTER'
    | 'CANCELLED';

export interface ClassificationSuggestion {
    slug: string;
    confidence: number;
}

export interface AdminDocumentClassification {
    classificationRunId: string | null;
    status: ClassificationRunStatus | null;
    attemptCount: number;
    modelId: string | null;
    ocrNeeded: boolean;
    failureCode: string | null;
    failureMessage: string | null;
    queuedAt: string | null;
    startedAt: string | null;
    completedAt: string | null;
    createdAt: string | null;
    collectionSuggestions: ClassificationSuggestion[];
    tagSuggestions: ClassificationSuggestion[];
}

export interface ClassificationRetryResult {
    classificationRunId: string;
    status: ClassificationRunStatus;
    attemptCount: number;
}

export interface DocumentSubmission {
    documentId: string;
    submissionId: string;
    title: string;
    description: string | null;
    slug: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    collectionSlugs: string[];
    tagSlugs: string[];
    submittedBy: string | null;
    visibilityStatus: 'HIDDEN' | 'PUBLIC' | 'REMOVED';
    mediaStatus: MediaStatus;
    submissionStatus: DocumentSubmissionStatus;
    submittedAt: string;
    reviewedAt: string | null;
    rejectionReason: string | null;
    removalReason: string | null;
    pageCount: number | null;
    aiSuggestedCollectionNames: string[];
}

/** Tab của danh sách tài liệu admin; tài liệu đã gỡ chỉ thuộc `REMOVED` */
export type AdminSubmissionStatusFilter =
    | 'ALL'
    | DocumentSubmissionStatus
    | 'REMOVED';

export interface AdminSubmissionFilters {
    status: AdminSubmissionStatusFilter;
    q: string;
    collection: string;
    tag: string;
    sort: 'newest' | 'oldest';
    /** 0-based */
    page: number;
    size: number;
}

export interface AdminSubmissionPage {
    items: DocumentSubmission[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

export interface AdminSubmissionStatusCounts {
    all: number;
    pendingProcessing: number;
    pendingReview: number;
    approved: number;
    rejected: number;
    removed: number;
}

export interface AdminReviewQueue {
    /** Đếm từ 1; null khi tài liệu không nằm trong hàng đợi */
    position: number | null;
    total: number;
    previousSubmissionId: string | null;
    nextSubmissionId: string | null;
}

export interface PublicDocument {
    documentId: string;
    title: string;
    description: string | null;
    slug: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    collectionSlugs: string[];
    tagSlugs: string[];
    publishedAt: string | null;
    pageCount: number | null;
    downloadCount: number;
    uploaderName: string | null;
}

export interface PublicDocumentFilters {
    query?: string;
    collectionSlug?: string;
    tagSlug?: string;
    limit?: number;
    sort?: 'newest' | 'name' | 'downloads';
}

export interface DocumentPreview {
    documentId: string;
    submissionId: string;
    title: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    submissionStatus: DocumentSubmissionStatus;
    previewUrl: string;
    downloadUrl: string;
}

export type DocumentAdminStatus =
    | 'PENDING_REVIEW'
    | 'APPROVED'
    | 'REJECTED'
    | 'REMOVED';

export interface DocumentAdminUpdateInput {
    submissionId: string;
    title?: string;
    taxonomy?: { collectionSlugs: string[]; tagSlugs: string[] };
    statusChange?: { status: DocumentAdminStatus; reason: string };
}

export interface UploadDocumentInput {
    title: string;
    description?: string;
    slug?: string;
    file: File;
    tagSlugs?: string[];
    resubmitDocumentId?: string;
}

export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}

export interface DocumentUploadResult {
    documentId: string;
    submissionId: string;
    mediaId: string;
    title: string;
    slug: string;
    description: string | null;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    visibilityStatus: 'HIDDEN' | 'PUBLIC' | 'REMOVED';
    mediaStatus: MediaStatus;
    submissionStatus: DocumentSubmissionStatus;
    submittedAt: string;
}
