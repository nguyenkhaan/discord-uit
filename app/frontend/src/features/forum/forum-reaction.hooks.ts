import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setForumReaction } from '@/features/forum/forum-reaction.service';
import { forumKeys } from '@/features/forum/forum.keys';
import type {
    ForumCommentList,
    ForumPost,
    ForumReactionSummary,
    ForumReactionType,
} from '@/features/forum/forum.type';
import { applyForumReaction } from '@/features/forum/forum.utils';

/** Like/dislike bài: đổi số ngay, lỗi thì trả lại như cũ */
export function usePostReactionMutation(postId: string) {
    const queryClient = useQueryClient();
    const key = forumKeys.detail(postId);

    function setReactions(
        update: (current?: ForumReactionSummary) => ForumReactionSummary
    ) {
        queryClient.setQueryData<ForumPost>(key, (post) =>
            post ? { ...post, reactions: update(post.reactions) } : post
        );
    }

    return useMutation({
        mutationFn: (reaction: ForumReactionType | null) =>
            setForumReaction('post', postId, reaction),
        onMutate: async (reaction) => {
            await queryClient.cancelQueries({ queryKey: key });
            const previous =
                queryClient.getQueryData<ForumPost>(key)?.reactions;
            setReactions((current) => applyForumReaction(current, reaction));
            return { previous };
        },
        onError: (_error, _reaction, context) =>
            setReactions(
                () => context?.previous ?? applyForumReaction(undefined, null)
            ),
        onSuccess: (summary) => setReactions(() => summary),
    });
}

/** Like/dislike bình luận, cập nhật trong danh sách bình luận của bài */
export function useCommentReactionMutation(postId: string, commentId: string) {
    const queryClient = useQueryClient();
    const key = forumKeys.comments(postId);

    function setReactions(
        update: (current?: ForumReactionSummary) => ForumReactionSummary
    ) {
        queryClient.setQueryData<ForumCommentList>(key, (list) =>
            list
                ? {
                      ...list,
                      comments: list.comments?.map((comment) =>
                          comment.id === commentId
                              ? {
                                    ...comment,
                                    reactions: update(comment.reactions),
                                }
                              : comment
                      ),
                  }
                : list
        );
    }

    return useMutation({
        mutationFn: (reaction: ForumReactionType | null) =>
            setForumReaction('comment', commentId, reaction),
        onMutate: async (reaction) => {
            await queryClient.cancelQueries({ queryKey: key });
            const previous = queryClient
                .getQueryData<ForumCommentList>(key)
                ?.comments?.find(
                    (comment) => comment.id === commentId
                )?.reactions;
            setReactions((current) => applyForumReaction(current, reaction));
            return { previous };
        },
        onError: (_error, _reaction, context) =>
            setReactions(
                () => context?.previous ?? applyForumReaction(undefined, null)
            ),
        onSuccess: (summary) => setReactions(() => summary),
    });
}
