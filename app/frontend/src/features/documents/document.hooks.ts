import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
    getAdminDocumentClassification,
    getAdminDocumentPreview,
    getPublicDocument,
    getPublicDocumentDownloadUrl,
    getPublicDocumentFile,
    listAdminSubmissions,
    listMySubmissions,
    cancelAdminDocumentClassification,
    searchPublicDocuments,
    triggerAdminDocumentClassification,
    updateAdminDocumentStatus,
    updateAdminDocumentTaxonomy,
    uploadDocument,
} from '@/features/documents/document.service';
import type {
    DocumentSubmission,
    DocumentTaxonomyUpdateInput,
    UploadDocumentInput,
    UploadProgress,
    PublicDocumentFilters,
} from '@/features/documents/document.type';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';

export const documentKeys = {
    all: ['documents'] as const,
    mySubmissions: () => [...documentKeys.all, 'my-submissions'] as const,
    adminSubmissions: () => [...documentKeys.all, 'admin-submissions'] as const,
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
            query.state.data?.some((submission) => submission.mediaStatus === 'SCANNING')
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

export function useAdminSubmissionsQuery() {
    return useQuery({
        queryKey: documentKeys.adminSubmissions(),
        queryFn: listAdminSubmissions,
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

export function useUpdateAdminDocumentStatusMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateAdminDocumentStatus,
        onSuccess: (_, variables) => {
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

export function useUpdateAdminDocumentTaxonomyMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            documentId,
            collectionSlugs,
            tagSlugs,
        }: DocumentTaxonomyUpdateInput) =>
            updateAdminDocumentTaxonomy(documentId, {
                collectionSlugs,
                tagSlugs,
            }),
        onSuccess: (updated) => {
            queryClient.setQueryData<DocumentSubmission[]>(
                documentKeys.adminSubmissions(),
                (current) =>
                    current?.map((item) =>
                        item.documentId === updated.documentId
                            ? {
                                  ...item,
                                  collectionSlugs: updated.collectionSlugs,
                                  tagSlugs: updated.tagSlugs,
                              }
                            : item
                    )
            );
            void queryClient.invalidateQueries({
                queryKey: documentKeys.adminSubmissions(),
            });
            void queryClient.invalidateQueries({ queryKey: taxonomyKeys.all });
        },
    });
}
