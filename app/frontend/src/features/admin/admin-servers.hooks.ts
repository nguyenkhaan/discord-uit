import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
    listAdminServers,
    updateAdminServerStatus,
    type AdminServerListParams,
    type AdminUpdateServerStatusRequest,
} from '@/features/admin/admin-servers.service';

export const adminServerKeys = {
    all: ['admin-servers'] as const,
    list: (params: AdminServerListParams) =>
        [...adminServerKeys.all, 'list', params] as const,
};

export function useAdminServersQuery(params: AdminServerListParams) {
    return useQuery({
        queryKey: adminServerKeys.list(params),
        queryFn: () => listAdminServers(params),
    });
}

export function useUpdateAdminServerStatusMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            serverId,
            request,
        }: {
            serverId: string;
            request: AdminUpdateServerStatusRequest;
        }) => updateAdminServerStatus(serverId, request),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: adminServerKeys.all }),
    });
}
