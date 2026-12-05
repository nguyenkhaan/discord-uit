import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    listAdminAccounts,
    updateAdminAccountStatus,
    type AdminAccountListParams,
    type UpdateAccountStatusRequest,
} from '@/features/admin/admin-accounts.service';

export const adminAccountKeys = {
    all: ['admin-accounts'] as const,
    list: (params: AdminAccountListParams) =>
        [...adminAccountKeys.all, 'list', params] as const,
};

export function useAdminAccountsQuery(params: AdminAccountListParams) {
    return useQuery({
        queryKey: adminAccountKeys.list(params),
        queryFn: () => listAdminAccounts(params),
        placeholderData: keepPreviousData,
    });
}

export function useUpdateAdminAccountStatusMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            userId,
            request,
        }: {
            userId: string;
            request: UpdateAccountStatusRequest;
        }) => updateAdminAccountStatus(userId, request),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: adminAccountKeys.all }),
    });
}
