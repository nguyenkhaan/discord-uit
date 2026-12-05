import { privateClient } from '@/api/client';

export type AdminServerRealStatus = 'ACTIVE' | 'LOCKED' | 'CLOSED';
export type AdminServerSort = 'MOST_MEMBERS' | 'NEWEST' | 'OLDEST';

export const ADMIN_SERVER_STATUS_META: Record<
    AdminServerRealStatus,
    { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
    ACTIVE: { label: 'Hoạt động', tone: 'success' },
    LOCKED: { label: 'Đã khóa', tone: 'warning' },
    CLOSED: { label: 'Đã đóng', tone: 'danger' },
};

export interface AdminServerItem {
    id: string;
    name: string;
    description: string | null;
    groupImageUrl: string | null;
    ownerUserId: string | null;
    ownerName: string;
    ownerAvatarUrl: string | null;
    memberCount: number;
    status: AdminServerRealStatus;
    createdAt: string;
}

export interface AdminServerPageResponse {
    items: AdminServerItem[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

export interface AdminServerListParams {
    q?: string;
    status?: AdminServerRealStatus;
    sort?: AdminServerSort;
    page?: number;
    size?: number;
}

export interface AdminUpdateServerStatusRequest {
    status: AdminServerRealStatus;
    reason: string;
}

export async function listAdminServers(
    params: AdminServerListParams = {}
): Promise<AdminServerPageResponse> {
    const response = await privateClient.get<AdminServerPageResponse>(
        '/admin/servers',
        { params }
    );
    return response.data;
}

export async function updateAdminServerStatus(
    serverId: string,
    request: AdminUpdateServerStatusRequest
): Promise<AdminServerItem> {
    const response = await privateClient.patch<AdminServerItem>(
        `/admin/servers/${serverId}/status`,
        request
    );
    return response.data;
}
