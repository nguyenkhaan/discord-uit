import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
    createReport,
    listAdminReports,
    removeReportedContent,
    updateAdminReport,
} from '@/features/report/report.service';
import type {
    AdminReportListParams,
    CreateReportRequest,
    RemoveReportedContentRequest,
    UpdateReportRequest,
} from '@/features/report/report.type';

export const reportKeys = {
    all: ['admin-reports'] as const,
    list: (params: AdminReportListParams) =>
        [...reportKeys.all, 'list', params] as const,
};

export function useCreateReportMutation() {
    return useMutation({
        mutationFn: (request: CreateReportRequest) => createReport(request),
    });
}

export function useAdminReportsQuery(params: AdminReportListParams) {
    return useQuery({
        queryKey: reportKeys.list(params),
        queryFn: () => listAdminReports(params),
    });
}

export function useUpdateAdminReportMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            reportId,
            request,
        }: {
            reportId: string;
            request: UpdateReportRequest;
        }) => updateAdminReport(reportId, request),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: reportKeys.all }),
    });
}

export function useRemoveReportedContentMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            reportId,
            request,
        }: {
            reportId: string;
            request: RemoveReportedContentRequest;
        }) => removeReportedContent(reportId, request),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: reportKeys.all }),
    });
}
