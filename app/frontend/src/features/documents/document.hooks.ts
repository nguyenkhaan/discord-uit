import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    getAdminDocumentClassification,
    getAdminDocumentPreview,
    getAdminReviewQueue,
    getAdminSubmission,
    getAdminSubmissionStatusCounts,
    getPublicDocument,
    getPublicDocumentDownloadUrl,
    getPublicDocumentFile,
    listAdminSubmissions,
    reviewAdminSubmission,
    listMySubmissions,
    cancelAdminDocumentClassification,
    searchPublicDocuments,
    triggerAdminDocumentClassification,
    updateAdminDocument,
    uploadDocument,
} from '@/features/documents/document.service';
import type {
    AdminSubmissionFilters,
    AdminSubmissionPage,
    DocumentSubmission,
    UploadDocumentInput,
    UploadProgress,
    PublicDocumentFilters,
} from '@/features/documents/document.type';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';
import { getApiErrorStatus } from '@/lib/api-error';

export const documentKeys = {
    all: ['documents'] as const,
    mySubmissions: () => [...documentKeys.all, 'my-submissions'] as const,
    /** Tiền tố chung: invalidate là làm mới cả danh sách, số đếm, chi tiết và hàng đợi */
    adminSubmissions: () => [...documentKeys.all, 'admin-submissions'] as const,
    adminSubmissionList: (filters: AdminSubmissionFilters) =>
        [...documentKeys.adminSubmissions(), 'list', filters] as const,
    adminSubmissionCounts: () =>
        [...documentKeys.adminSubmissions(), 'status-counts'] as const,
    adminSubmission: (id: string) =>
        [...documentKeys.adminSubmissions(), 'detail', id] as const,
    adminReviewQueue: (submissionId: string) =>
        [
            ...documentKeys.adminSubmissions(),
            'review-queue',
            submissionId,
        ] as const,
    adminPreview: (submissionId: string) =>
        [...documentKeys.all, 'admin-preview', submissionId] as const,
    adminClassification: (submissionId: string) =>
        [...documentKeys.all, 'admin-classification', submissionId] as const,
    publicSearch: (filters: PublicDocumentFilters) =>
        [...documentKeys.all, 'public-search', filters] as const,
    publicDocument: (slug: string) =>
        [...documentKeys.all, 'public-detail', slug] as const,
    publicDocumentFile: (slug: string) =>
        [...documentKeys.all, 'public-file', slug] as const,
};

export function useMySubmissionsQuery() {
    return useQuery({
        queryKey: documentKeys.mySubmissions(),
        queryFn: listMySubmissions,
        refetchInterval: (query) =>
            query.state.data?.some(
                (submission) => submission.mediaStatus === 'SCANNING'
            )
                ? 5000
                : false,
    });
}

export function usePublicDocumentsQuery(filters: PublicDocumentFilters) {
    return useQuery({
        queryKey: documentKeys.publicSearch(filters),
        queryFn: () => searchPublicDocuments(filters),
    });
}

export function usePublicDocumentQuery(slug: string | undefined) {
    return useQuery({
        enabled: Boolean(slug),
        queryKey: documentKeys.publicDocument(slug ?? ''),
        queryFn: () => getPublicDocument(slug ?? ''),
    });
}

export function usePublicDocumentFileQuery(slug: string | undefined) {
    return useQuery({
        enabled: Boolean(slug),
        queryKey: documentKeys.publicDocumentFile(slug ?? ''),
        queryFn: () => getPublicDocumentFile(slug ?? ''),
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });
}

export function usePublicDocumentDownloadMutation() {
    return useMutation({ mutationFn: getPublicDocumentDownloadUrl });
}

export function useAdminSubmissionsQuery(filters: AdminSubmissionFilters) {
    return useQuery({
        queryKey: documentKeys.adminSubmissionList(filters),
        queryFn: () => listAdminSubmissions(filters),
        placeholderData: keepPreviousData,
    });
}

export function useAdminSubmissionStatusCountsQuery() {
    return useQuery({
        queryKey: documentKeys.adminSubmissionCounts(),
        queryFn: getAdminSubmissionStatusCounts,
    });
}

/** `id` có thể là submissionId hoặc documentId. */
export function useAdminSubmissionQuery(id: string | undefined) {
    return useQuery({
        enabled: Boolean(id),
        queryKey: documentKeys.adminSubmission(id ?? ''),
        queryFn: () => getAdminSubmission(id ?? ''),
        // Id không tồn tại thì báo "không tìm thấy" ngay, không thử lại
        retry: (failureCount, error) =>
            getApiErrorStatus(error) !== 404 && failureCount < 3,
    });
}

export function useAdminReviewQueueQuery(submissionId: string | undefined) {
    return useQuery({
        enabled: Boolean(submissionId),
        queryKey: documentKeys.adminReviewQueue(submissionId ?? ''),
        queryFn: () => getAdminReviewQueue(submissionId ?? ''),
    });
}

export function useReviewAdminSubmissionMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: reviewAdminSubmission,
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: documentKeys.adminSubmissions(),
            }),
    });
}

export function useAdminDocumentPreviewQuery(submissionId: string | undefined) {
    return useQuery({
        enabled: Boolean(submissionId),
        queryKey: documentKeys.adminPreview(submissionId ?? ''),
        queryFn: () => getAdminDocumentPreview(submissionId ?? ''),
    });
}

export function useAdminDocumentClassificationQuery(
    submissionId: string | undefined,
    isSubmissionProcessing: boolean
) {
    return useQuery({
        enabled: Boolean(submissionId),
        queryKey: documentKeys.adminClassification(submissionId ?? ''),
        queryFn: () => getAdminDocumentClassification(submissionId ?? ''),
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            return status === 'QUEUED' ||
                status === 'RUNNING' ||
                (status == null && isSubmissionProcessing)
                ? 3000
                : false;
        },
    });
}

export function useUploadDocumentMutation(
    onProgress?: (progress: UploadProgress) => void
) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: UploadDocumentInput) =>
            uploadDocument(input, onProgress),
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: documentKeys.mySubmissions(),
                }),
                queryClient.invalidateQueries({
                    queryKey: documentKeys.all,
                }),
            ]).then(() => undefined),
    });
}

export function useUpdateAdminDocumentMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateAdminDocument,
        onSuccess: (updated, variables) => {
            queryClient.setQueriesData<unknown>(
                { queryKey: documentKeys.adminSubmissions() },
                (current: unknown) => replaceAdminSubmission(current, updated)
            );
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminSubmissions(),
            });
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminPreview(variables.submissionId),
            });
            void queryClient.invalidateQueries({ queryKey: taxonomyKeys.all });
        },
    });
}

export function useTriggerAdminDocumentClassificationMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: triggerAdminDocumentClassification,
        onSuccess: (_, submissionId) => {
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminClassification(submissionId),
            });
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminSubmissions(),
            });
        },
    });
}

export function useCancelAdminDocumentClassificationMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: cancelAdminDocumentClassification,
        onSuccess: (_, submissionId) => {
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminClassification(submissionId),
            });
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminSubmissions(),
            });
        },
    });
}

function isSubmission(value: unknown): value is DocumentSubmission {
    return (
        typeof value === 'object' && value !== null && 'submissionId' in value
    );
}

function isSubmissionPage(value: unknown): value is AdminSubmissionPage {
    return (
        typeof value === 'object' &&
        value !== null &&
        Array.isArray((value as { items?: unknown }).items)
    );
}

/**
 * Hiện ngay bản vừa lưu trong mọi trang danh sách và chi tiết đang cache.
 * Response cập nhật không kèm gợi ý AI nên giữ gợi ý cũ cho tới khi refetch xong.
 */
function replaceAdminSubmission(
    current: unknown,
    updated: DocumentSubmission
): unknown {
    const merge = (item: DocumentSubmission) =>
        item.submissionId === updated.submissionId
            ? {
                  ...updated,
                  aiSuggestedCollectionNames: item.aiSuggestedCollectionNames,
              }
            : item;
    if (isSubmissionPage(current)) {
        return { ...current, items: current.items.map(merge) };
    }
    if (isSubmission(current)) return merge(current);
    return current;
}
