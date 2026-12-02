import type { ForumPostSort } from '@/features/forum/forum.type';

export const dashboardKeys = {
    all: ['dashboard'] as const,
    overview: () => [...dashboardKeys.all, 'overview'] as const,
    forumHighlight: (sort: ForumPostSort) =>
        [...dashboardKeys.all, 'forum-highlight', sort] as const,
};
