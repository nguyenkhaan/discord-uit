import {
    useMutation,
    useQueryClient,
    type InfiniteData,
} from '@tanstack/react-query';

import { setForumReaction } from '@/features/forum/forum-reaction.service';
import { forumKeys } from '@/features/forum/forum.keys';
import type {
    ForumCommentList,
    ForumPost,
    ForumPostPage,
    ForumReactionSummary,
    ForumReactionType,
} from '@/features/forum/forum.type';
import { applyForumReaction } from '@/features/forum/forum.utils';

/** Like/dislike bài: đổi số ngay trên cả trang chi tiết lẫn danh sách, lỗi thì trả lại như cũ */
export function usePostReactionMutation(postId: string) {
    const queryClient = useQueryClient();
    const detailKey = forumKeys.detail(postId);
    const listsKey = forumKeys.lists();

    function patchDetail(
        update: (current?: ForumReactionSummary) => ForumReactionSummary
    ) {
        queryClient.setQueryData<ForumPost>(detailKey, (post) =>
            post ? { ...post, reactions: update(post.reactions) } : post
        );
    }

    function patchLists(
        update: (current?: ForumReactionSummary) => ForumReactionSummary
    ) {
        queryClient.setQueriesData<InfiniteData<ForumPostPage>>(
            { queryKey: listsKey },
            (data) => {
                if (!data) return data;
                let changed = false;
                const pages = data.pages.map((page) => {
                    if (!page.items?.some((item) => item.id === postId)) {
                        return page;
                    }
                    changed = true;
                    return {
                        ...page,
                        items: page.items.map((item) =>
                            item.id === postId
                                ? { ...item, reactions: update(item.reactions) }
                                : item
                        ),
                    };
                });
                return changed ? { ...data, pages } : data;
            }
        );
    }

    function setReactions(
        update: (current?: ForumReactionSummary) => ForumReactionSummary
    ) {
        patchDetail(update);
        patchLists(update);
    }

    return useMutation({
        mutationFn: (reaction: ForumReactionType | null) =>
            setForumReaction('post', postId, reaction),
        onMutate: async (reaction) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: detailKey }),
                queryClient.cancelQueries({ queryKey: listsKey }),
            ]);
            const previousDetail =
                queryClient.getQueryData<ForumPost>(detailKey)?.reactions;
            const previousLists = queryClient.getQueriesData<
                InfiniteData<ForumPostPage>
            >({ queryKey: listsKey });
            setReactions((current) => applyForumReaction(current, reaction));
            return { previousDetail, previousLists };
        },
        onError: (_error, _reaction, context) => {
            if (context?.previousDetail !== undefined) {
                patchDetail(() => context.previousDetail!);
            }
            context?.previousLists.forEach(([key, snapshot]) => {
                queryClient.setQueryData(key, snapshot);
            });
        },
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
