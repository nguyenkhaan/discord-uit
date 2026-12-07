import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
    createForumComment,
    deleteForumComment,
    listForumComments,
    updateForumComment,
} from '@/features/forum/forum-comment.service';
import { forumKeys } from '@/features/forum/forum.keys';
import type {
    CreateForumCommentRequest,
    UpdateForumCommentRequest,
} from '@/features/forum/forum.type';

/** Bình luận của bài; chỉ tải khi bài đã duyệt */
export function useForumComments(postId: string, enabled: boolean) {
    return useQuery({
        enabled: enabled && postId !== '',
        queryKey: forumKeys.comments(postId),
        queryFn: () => listForumComments(postId),
    });
}

/** Tải lại bình luận, danh sách bài và thẻ tác giả (số bình luận, hoạt động gần nhất) */
function useInvalidateComments(postId: string) {
    const queryClient = useQueryClient();
    return () =>
        Promise.all([
            queryClient.invalidateQueries({
                queryKey: forumKeys.comments(postId),
            }),
            queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
            queryClient.invalidateQueries({
                queryKey: forumKeys.authorProfile(postId),
            }),
        ]);
}

export function useCreateForumCommentMutation(postId: string) {
    const invalidate = useInvalidateComments(postId);
    return useMutation({
        mutationFn: (body: CreateForumCommentRequest) =>
            createForumComment(postId, body),
        onSuccess: invalidate,
    });
}

export function useUpdateForumCommentMutation(postId: string) {
    const invalidate = useInvalidateComments(postId);
    return useMutation({
        mutationFn: ({
            commentId,
            body,
        }: {
            commentId: string;
            body: UpdateForumCommentRequest;
        }) => updateForumComment(commentId, body),
        onSuccess: invalidate,
    });
}

export function useDeleteForumCommentMutation(postId: string) {
    const invalidate = useInvalidateComments(postId);
    return useMutation({
        mutationFn: deleteForumComment,
        onSuccess: invalidate,
    });
}
