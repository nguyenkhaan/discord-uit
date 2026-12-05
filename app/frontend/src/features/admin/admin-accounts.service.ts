import { privateClient } from '@/api/client';

export type AdminSystemRole = 'USER' | 'ADMIN';
export type AdminAccountType = 'UIT' | 'PERSONAL';
export type AdminAccountStatus = 'UNVERIFIED' | 'ACTIVE' | 'BANNED';

export interface AdminAccountItem {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
    systemRole: AdminSystemRole;
    accountType: AdminAccountType;
    accountStatus: AdminAccountStatus;
    postCount: number;
    documentCount: number;
    createdAt: string;
}

export interface AdminAccountPageResponse {
    items: AdminAccountItem[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

export interface AdminAccountListParams {
    q?: string;
    role?: AdminSystemRole;
    accountType?: AdminAccountType;
    status?: AdminAccountStatus;
    page?: number;
    size?: number;
}

export interface UpdateAccountStatusRequest {
    status: 'ACTIVE' | 'BANNED';
    reason: string;
}

export async function listAdminAccounts(
    params: AdminAccountListParams = {}
): Promise<AdminAccountPageResponse> {
    const response = await privateClient.get<AdminAccountPageResponse>(
        '/admin/accounts',
        { params }
    );
    return response.data;
}

export async function updateAdminAccountStatus(
    userId: string,
    request: UpdateAccountStatusRequest
): Promise<AdminAccountItem> {
    const response = await privateClient.patch<AdminAccountItem>(
        `/admin/accounts/${userId}/status`,
        request
    );
    return response.data;
}
