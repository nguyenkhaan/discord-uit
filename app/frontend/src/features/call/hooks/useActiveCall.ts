import { useQuery, type QueryClient } from '@tanstack/react-query';

import { getActiveCall } from '@/features/call/call.service';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';

export const activeCallKey = (serverId: string) =>
    ['calls', 'active', serverId] as const;

/**
 * Polls the server's active call so the pre-join screen shows who is
 * already inside, and the call screen knows who the coordinator is.
 */
export function useActiveCall(serverId: string, refetchIntervalMs = 5000) {
    return useQuery({
        queryKey: activeCallKey(serverId),
        queryFn: () => getActiveCall(serverId),
        enabled: Boolean(serverId),
        refetchInterval: refetchIntervalMs,
        refetchOnWindowFocus: true,
    });
}

/**
 * Live-call badges read the overview, which only polls every minute;
 * refresh it as soon as we learn a call started or ended.
 */
export function refreshCallState(queryClient: QueryClient, serverId: string) {
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: dashboardKeys.overview() }),
        queryClient.invalidateQueries({
            queryKey: activeCallKey(serverId),
            exact: true,
        }),
    ]);
}
