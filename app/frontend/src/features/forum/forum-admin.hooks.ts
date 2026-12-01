import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    getAdminForumPost,
    getAdminForumPostStatusCounts,
    listAdminForumPosts,
    moderateForumPost,
    removeForumComment,
    revealForumIdentity,
} from '@/features/forum/forum-admin.service';
import { forumKeys } from '@/features/forum/forum.keys';
import type {
    AdminForumPostFilter,
    ForumModerationAction,
} from '@/features/forum/forum.type';

export function useAdminForumPosts(filter: AdminForumPostFilter) {
    return useQuery({
        queryKey: forumKeys.adminList(filter),
        queryFn: () => listAdminForumPosts(filter),
        // Giữ trang cũ khi chuyển trang để bảng không nhảy
        placeholderData: keepPreviousData,
    });
}

export function useAdminForumPostStatusCounts() {
    return useQuery({
        queryKey: forumKeys.adminCounts(),
        queryFn: getAdminForumPostStatusCounts,
    });
}

export function useAdminForumPost(postId: string | null) {
    return useQuery({
        enabled: Boolean(postId),
        queryKey: forumKeys.adminDetail(postId ?? ''),
        queryFn: () => getAdminForumPost(postId ?? ''),
    });
}

/** Duyệt/từ chối/gỡ; xong thì tải lại bảng admin và danh sách công khai */
export function useModerateForumPostMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            postId,
            action,
            reason,
        }: {
            postId: string;
            action: ForumModerationAction;
            reason?: string;
        }) => moderateForumPost(postId, action, reason),
        onSuccess: (_data, { postId }) =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: forumKeys.admin() }),
                queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
                queryClient.invalidateQueries({
                    queryKey: forumKeys.detail(postId),
                }),
                queryClient.invalidateQueries({ queryKey: forumKeys.mine() }),
                queryClient.invalidateQueries({
                    queryKey: forumKeys.popularTopics(),
                }),
            ]),
    });
}

/** Xem danh tính: chỉ là mutation, không lưu query cache, xoá ngay khi không dùng */
export function useRevealForumIdentityMutation() {
    return useMutation({
        mutationFn: revealForumIdentity,
        gcTime: 0,
    });
}

/** Admin gỡ bình luận; xong thì tải lại bình luận và số bình luận ở danh sách */
export function useRemoveForumCommentMutation(postId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            commentId,
            reason,
        }: {
            commentId: string;
            reason: string;
        }) => removeForumComment(commentId, reason),
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: forumKeys.comments(postId),
                }),
                queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
            ]),
    });
}
