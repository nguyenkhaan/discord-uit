import {
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { forumKeys } from '@/features/forum/forum.keys';
import {
    createForumPost,
    deleteForumPost,
    getForumPost,
    getForumPostAuthorProfile,
    getMyForumPostStatusCounts,
    getPopularForumTopics,
    listMyForumPosts,
    searchForumPosts,
    updateForumPost,
    uploadForumMedia,
} from '@/features/forum/forum.service';
import type {
    ForumPost,
    ForumPostFilter,
    UpdateForumPostInput,
} from '@/features/forum/forum.type';

/** Trang tiếp theo, undefined khi đã hết */
function nextPage(page: { page?: number; totalPages?: number }) {
    const current = page.page ?? 0;
    return current + 1 < (page.totalPages ?? 0) ? current + 1 : undefined;
}

/** Danh sách bài đã duyệt theo bộ lọc */
export function useForumFeed(filter: ForumPostFilter) {
    return useInfiniteQuery({
        queryKey: forumKeys.list(filter),
        queryFn: ({ pageParam }) => searchForumPosts(filter, pageParam),
        initialPageParam: 0,
        getNextPageParam: nextPage,
    });
}

/** Chủ đề phổ biến cho cột lọc */
export function usePopularForumTopics() {
    return useQuery({
        queryKey: forumKeys.popularTopics(),
        queryFn: () => getPopularForumTopics(),
        staleTime: 5 * 60 * 1000,
    });
}

/** Bài của tôi (dùng cho trang Profile sau này) */
export function useMyForumPosts(enabled: boolean) {
    return useInfiniteQuery({
        enabled,
        queryKey: forumKeys.mine(),
        queryFn: ({ pageParam }) => listMyForumPosts(pageParam),
        initialPageParam: 0,
        getNextPageParam: nextPage,
    });
}

export function useMyForumPostStatusCounts(enabled: boolean = true) {
    return useQuery({
        enabled,
        queryKey: forumKeys.mineCounts(),
        queryFn: getMyForumPostStatusCounts,
    });
}

export function useForumPost(postId: string) {
    return useQuery({
        enabled: postId !== '',
        queryKey: forumKeys.detail(postId),
        queryFn: () => getForumPost(postId),
        retry: false,
    });
}

export function useForumPostAuthorProfile(
    postId: string,
    enabled: boolean = true
) {
    return useQuery({
        enabled: enabled && postId !== '',
        queryKey: forumKeys.authorProfile(postId),
        queryFn: () => getForumPostAuthorProfile(postId),
        retry: false,
    });
}

/** Đăng/sửa/xoá xong thì tải lại mọi danh sách forum */
function useInvalidateForum() {
    const queryClient = useQueryClient();
    return (post?: ForumPost) => {
        if (post?.id) queryClient.setQueryData(forumKeys.detail(post.id), post);
        return Promise.all([
            queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
            queryClient.invalidateQueries({ queryKey: forumKeys.mine() }),
        ]);
    };
}

export function useCreateForumPostMutation() {
    const invalidate = useInvalidateForum();
    return useMutation({
        mutationFn: createForumPost,
        onSuccess: (post) => invalidate(post),
    });
}

export function useUpdateForumPostMutation(postId: string) {
    const invalidate = useInvalidateForum();
    return useMutation({
        mutationFn: (body: UpdateForumPostInput) =>
            updateForumPost(postId, body),
        onSuccess: (post) => invalidate(post),
    });
}

export function useDeleteForumPostMutation() {
    const queryClient = useQueryClient();
    const invalidate = useInvalidateForum();
    return useMutation({
        mutationFn: deleteForumPost,
        onSuccess: (_data, postId) => {
            queryClient.removeQueries({ queryKey: forumKeys.detail(postId) });
            return invalidate();
        },
    });
}

export function useUploadForumMediaMutation() {
    return useMutation({ mutationFn: uploadForumMedia });
}
