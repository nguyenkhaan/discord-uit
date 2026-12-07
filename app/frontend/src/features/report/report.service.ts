import { privateClient } from '@/api/client';
import type {
    AdminReportListParams,
    AdminReportPageResponse,
    AdminReportResponse,
    CreateReportRequest,
    RemoveReportedContentRequest,
    ReportCreatedResponse,
    UpdateReportRequest,
} from '@/features/report/report.type';

export async function createReport(
    request: CreateReportRequest
): Promise<ReportCreatedResponse> {
    const response = await privateClient.post<ReportCreatedResponse>(
        '/reports',
        request
    );
    return response.data;
}

export async function listAdminReports(
    params: AdminReportListParams = {}
): Promise<AdminReportPageResponse> {
    const response = await privateClient.get<AdminReportPageResponse>(
        '/admin/reports',
        { params }
    );
    return response.data;
}

export async function getAdminReport(
    reportId: string
): Promise<AdminReportResponse> {
    const response = await privateClient.get<AdminReportResponse>(
        `/admin/reports/${reportId}`
    );
    return response.data;
}

export async function updateAdminReport(
    reportId: string,
    request: UpdateReportRequest
): Promise<AdminReportResponse> {
    const response = await privateClient.patch<AdminReportResponse>(
        `/admin/reports/${reportId}`,
        request
    );
    return response.data;
}

export async function removeReportedContent(
    reportId: string,
    request: RemoveReportedContentRequest
): Promise<AdminReportResponse> {
    const response = await privateClient.post<AdminReportResponse>(
        `/admin/reports/${reportId}/remove-content`,
        request
    );
    return response.data;
}
