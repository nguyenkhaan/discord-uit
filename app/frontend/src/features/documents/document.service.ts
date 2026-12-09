import axios from 'axios';

import { privateClient, publicClient } from '@/api/client';
import type {
    AdminDocumentClassification,
    AdminReviewQueue,
    AdminSubmissionFilters,
    AdminSubmissionPage,
    AdminSubmissionStatusCounts,
    ClassificationRetryResult,
    DocumentAdminUpdateInput,
    DocumentPreview,
    PublicDocument,
    PublicDocumentFilters,
    DocumentSubmission,
    DocumentUploadResult,
    UploadDocumentInput,
    UploadProgress,
} from '@/features/documents/document.type';

interface UploadInitResponse {
    documentId: string;
    submissionId: string;
    mediaId: string;
    uploadUrl: string;
    uploadUrlExpiresAt: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    visibilityStatus: DocumentUploadResult['visibilityStatus'];
    mediaStatus: DocumentUploadResult['mediaStatus'];
    submissionStatus: DocumentUploadResult['submissionStatus'];
}

interface PublicDownloadUrlResponse {
    downloadUrl: string;
    expiresAt: string;
}

const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

export function validateDocumentFile(file: File): string | null {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['pdf', 'docx', 'pptx', 'txt'].includes(extension)) {
        return 'Chỉ hỗ trợ file PDF, DOCX, PPTX hoặc TXT.';
    }
    if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
        return 'Kích thước file phải từ 1 byte đến 5 MB.';
    }
    if (!file.type) {
        return 'Không xác định được MIME type của file.';
    }
    return null;
}

async function putWithRetry(
    uploadUrl: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void
): Promise<void> {
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            await axios.put(uploadUrl, file, {
                headers: { 'Content-Type': file.type },
                onUploadProgress: (event) => {
                    const total = event.total ?? file.size;
                    onProgress?.({
                        loaded: event.loaded,
                        total,
                        percentage: Math.min(
                            100,
                            Math.round((event.loaded / total) * 100)
                        ),
                    });
                },
            });
            return;
        } catch (error) {
            lastError = error;
        }
    }
    throw lastError instanceof Error
        ? lastError
        : new Error('Không thể tải file lên storage.');
}

export async function uploadDocument(
    input: UploadDocumentInput,
    onProgress?: (progress: UploadProgress) => void
): Promise<DocumentUploadResult> {
    const fileError = validateDocumentFile(input.file);
    if (fileError) throw new Error(fileError);

    const uploadMetadata = {
        title: input.title,
        description: input.description || undefined,
        slug: input.slug || undefined,
        fileName: input.file.name,
        mimeType: input.file.type,
        sizeBytes: input.file.size,
        tagSlugs: input.tagSlugs ?? [],
    };
    const init = input.resubmitDocumentId
        ? await privateClient.post<UploadInitResponse>(
              `/documents/${input.resubmitDocumentId}/resubmit-init`,
              uploadMetadata
          )
        : await privateClient.post<UploadInitResponse>(
              '/documents/upload-init',
              uploadMetadata
          );

    await putWithRetry(init.data.uploadUrl, input.file, onProgress);
    const complete = await privateClient.post<DocumentUploadResult>(
        `/documents/${init.data.submissionId}/complete`
    );
    return complete.data;
}

export async function listMySubmissions(): Promise<DocumentSubmission[]> {
    const response = await privateClient.get<DocumentSubmission[]>(
        '/documents/my-submissions'
    );
    return response.data;
}

export async function listAdminSubmissions(
    filters: AdminSubmissionFilters
): Promise<AdminSubmissionPage> {
    const response = await privateClient.get<AdminSubmissionPage>(
        '/admin/documents/submissions',
        { params: filters }
    );
    return response.data;
}

/** Kích thước trang lớn nhất server cho phép; dùng để duyệt hết các trang khi xuất CSV */
const ADMIN_SUBMISSION_EXPORT_PAGE_SIZE = 100;

/** Mọi tài liệu khớp bộ lọc, tải lần lượt từng trang (chỉ dùng khi xuất CSV) */
export async function listAllAdminSubmissions(
    filters: Omit<AdminSubmissionFilters, 'page' | 'size'>
): Promise<DocumentSubmission[]> {
    const items: DocumentSubmission[] = [];
    for (let page = 0; ; page += 1) {
        const result = await listAdminSubmissions({
            ...filters,
            page,
            size: ADMIN_SUBMISSION_EXPORT_PAGE_SIZE,
        });
        items.push(...result.items);
        if (page + 1 >= result.totalPages || result.items.length === 0) {
            return items;
        }
    }
}

export async function getAdminSubmissionStatusCounts(): Promise<AdminSubmissionStatusCounts> {
    const response = await privateClient.get<AdminSubmissionStatusCounts>(
        '/admin/documents/submissions/status-counts'
    );
    return response.data;
}

/** `id` có thể là submissionId hoặc documentId (mở lần gửi mới nhất của tài liệu) */
export async function getAdminSubmission(
    id: string
): Promise<DocumentSubmission> {
    const response = await privateClient.get<DocumentSubmission>(
        `/admin/documents/submissions/${id}`
    );
    return response.data;
}

export async function getAdminReviewQueue(
    submissionId: string
): Promise<AdminReviewQueue> {
    const response = await privateClient.get<AdminReviewQueue>(
        `/admin/documents/submissions/${submissionId}/review-queue`
    );
    return response.data;
}

export async function reviewAdminSubmission({
    submissionId,
    decision,
    rejectionReason,
}: {
    submissionId: string;
    decision: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
}): Promise<void> {
    await privateClient.post(
        `/admin/documents/submissions/${submissionId}/review`,
        { decision, rejectionReason }
    );
}

export async function getAdminDocumentPreview(
    submissionId: string
): Promise<DocumentPreview> {
    const response = await privateClient.get<DocumentPreview>(
        `/admin/documents/submissions/${submissionId}/preview-url`
    );
    return response.data;
}

export async function getAdminDocumentClassification(
    submissionId: string
): Promise<AdminDocumentClassification> {
    const response = await privateClient.get<AdminDocumentClassification>(
        `/admin/documents/submissions/${submissionId}/classification`
    );
    return response.data;
}

export async function triggerAdminDocumentClassification(
    submissionId: string
): Promise<ClassificationRetryResult> {
    const response = await privateClient.post<ClassificationRetryResult>(
        `/admin/documents/submissions/${submissionId}/classification/trigger`
    );
    return response.data;
}

export async function cancelAdminDocumentClassification(
    submissionId: string
): Promise<ClassificationRetryResult> {
    const response = await privateClient.post<ClassificationRetryResult>(
        `/admin/documents/submissions/${submissionId}/classification/cancel`
    );
    return response.data;
}

export async function updateAdminDocument({
    submissionId,
    title,
    taxonomy,
    statusChange,
}: DocumentAdminUpdateInput): Promise<DocumentSubmission> {
    const response = await privateClient.patch<DocumentSubmission>(
        `/admin/documents/submissions/${submissionId}`,
        { title, ...taxonomy, ...statusChange }
    );
    return response.data;
}

export async function searchPublicDocuments(
    filters: PublicDocumentFilters
): Promise<PublicDocument[]> {
    const response = await publicClient.get<PublicDocument[]>(
        '/documents/public',
        {
            params: filters,
        }
    );
    return response.data;
}

export async function getPublicDocument(slug: string): Promise<PublicDocument> {
    const response = await publicClient.get<PublicDocument>(
        `/documents/public/${encodeURIComponent(slug)}`
    );
    return response.data;
}

export async function getPublicDocumentDownloadUrl(
    slug: string
): Promise<string> {
    const response = await publicClient.get<PublicDownloadUrlResponse>(
        `/documents/public/${encodeURIComponent(slug)}/download-url`
    );
    return response.data.downloadUrl;
}

export async function fetchDocumentFile(url: string): Promise<Blob> {
    const response = await axios.get<Blob>(url, { responseType: 'blob' });
    return response.data;
}

export async function getPublicDocumentFile(slug: string): Promise<Blob> {
    const response = await publicClient.get<PublicDownloadUrlResponse>(
        `/documents/public/${encodeURIComponent(slug)}/preview-url`
    );
    return fetchDocumentFile(response.data.downloadUrl);
}
