import type {
    AdminForumPostFilter,
    ForumPostFilter,
} from '@/features/forum/forum.type';

export const forumKeys = {
    all: ['forum'] as const,
    lists: () => [...forumKeys.all, 'list'] as const,
    list: (filter: ForumPostFilter) => [...forumKeys.lists(), filter] as const,
    mine: () => [...forumKeys.all, 'mine'] as const,
    mineCounts: () => [...forumKeys.mine(), 'counts'] as const,
    detail: (postId: string) => [...forumKeys.all, 'detail', postId] as const,
    authorProfile: (postId: string) =>
        [...forumKeys.detail(postId), 'author-profile'] as const,
    comments: (postId: string) =>
        [...forumKeys.all, 'comments', postId] as const,
    popularTopics: () => [...forumKeys.all, 'popular-topics'] as const,
    admin: () => [...forumKeys.all, 'admin'] as const,
    adminList: (filter: AdminForumPostFilter) =>
        [...forumKeys.admin(), 'list', filter] as const,
    adminCounts: () => [...forumKeys.admin(), 'counts'] as const,
    adminDetail: (postId: string) =>
        [...forumKeys.admin(), 'detail', postId] as const,
};
