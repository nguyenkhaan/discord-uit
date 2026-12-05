import { privateClient } from '@/api/client';
import type { ReportTargetType } from '@/features/report/report.type';

export interface AdminOverviewCounts {
    totalAccounts: number;
    totalServers: number;
    totalDocuments: number;
    pendingReports: number;
    pendingDocuments: number;
    pendingForumPosts: number;
}

export interface DailyRegistration {
    date: string;
    count: number;
}

export interface PendingReportSummary {
    id: string;
    targetType: ReportTargetType;
    targetId: string;
    reason: string;
    reporterName: string;
    createdAt: string;
}

export interface AdminOverviewResponse {
    counts: AdminOverviewCounts;
    newAccounts7Days: number;
    registrationsByDay7d: DailyRegistration[];
    latestPendingReports: PendingReportSummary[];
}

export async function getAdminOverview(): Promise<AdminOverviewResponse> {
    const response =
        await privateClient.get<AdminOverviewResponse>('/admin/overview');
    return response.data;
}
