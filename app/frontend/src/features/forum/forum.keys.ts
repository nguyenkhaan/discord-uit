import type { ForumPostFilter } from '@/features/forum/forum.type';

export const forumKeys = {
    all: ['forum'] as const,
    lists: () => [...forumKeys.all, 'list'] as const,
    list: (filter: ForumPostFilter) => [...forumKeys.lists(), filter] as const,
    mine: () => [...forumKeys.all, 'mine'] as const,
    detail: (postId: string) => [...forumKeys.all, 'detail', postId] as const,
    comments: (postId: string) =>
        [...forumKeys.all, 'comments', postId] as const,
    popularTopics: () => [...forumKeys.all, 'popular-topics'] as const,
};
