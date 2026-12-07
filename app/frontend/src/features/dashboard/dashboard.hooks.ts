import { useQuery } from '@tanstack/react-query';

import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
import { getHomeOverview } from '@/features/dashboard/dashboard.service';
import { searchForumPosts } from '@/features/forum/forum.service';
import type { ForumPostSort } from '@/features/forum/forum.type';

/** Làm mới mỗi phút để "Hoạt động gần đây" và "Đang gọi" không quá cũ */
const OVERVIEW_REFETCH_MS = 60_000;

export function useHomeOverview() {
    return useQuery({
        queryKey: dashboardKeys.overview(),
        queryFn: getHomeOverview,
        refetchInterval: OVERVIEW_REFETCH_MS,
    });
}

/** Bài đứng đầu theo cách sắp xếp: TOP là nổi bật, ACTIVE là đang bàn luận */
export function useForumHighlight(sort: ForumPostSort) {
    return useQuery({
        queryKey: dashboardKeys.forumHighlight(sort),
        queryFn: () => searchForumPosts({ q: '', topics: [], sort }, 0),
        select: (page) => page.items?.[0] ?? null,
    });
}
