import { useQuery } from '@tanstack/react-query';

import { getAdminOverview } from '@/features/admin/admin-overview.service';

export const adminOverviewKeys = {
    all: ['admin-overview'] as const,
};

export function useAdminOverviewQuery() {
    return useQuery({
        queryKey: adminOverviewKeys.all,
        queryFn: getAdminOverview,
        staleTime: 30_000,
    });
}
