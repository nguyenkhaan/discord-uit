import { privateClient } from '@/api/client';
import type {
    CreateForumPostInput,
    ForumAuthorProfile,
    ForumPost,
    ForumPostFilter,
    ForumPostPage,
    ForumPostStatusCount,
    ForumTopicCount,
    MyForumPostPage,
    UpdateForumPostInput,
} from '@/features/forum/forum.type';

const FORUM_POSTS_ENDPOINT = '/forum/posts';

export const FORUM_PAGE_SIZE = 20;

export async function uploadForumMedia(file: File): Promise<{ mediaId: string; url: string }> {
    const form = new FormData();
    form.append('file', file);
    const response = await privateClient.post<{ mediaId: string; url: string }>(
        '/forum/media', form, { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
}

/** Gửi topics=a&topics=b thay vì topics[]=a cho Spring */
const REPEAT_PARAMS = { indexes: null } as const;

/** GET /forum/posts — bài đã duyệt */
export async function searchForumPosts(
    filter: ForumPostFilter,
    page: number
): Promise<ForumPostPage> {
    const response = await privateClient.get<ForumPostPage>(
        FORUM_POSTS_ENDPOINT,
        {
            params: {
                q: filter.q || undefined,
                topics: filter.topics.length > 0 ? filter.topics : undefined,
                sort: filter.sort,
                unanswered: filter.unanswered ? true : undefined,
                page,
                size: FORUM_PAGE_SIZE,
            },
            paramsSerializer: REPEAT_PARAMS,
        }
    );
    return response.data;
}

/** GET /forum/posts/mine — bài của tôi ở mọi trạng thái */
export async function listMyForumPosts(page: number): Promise<MyForumPostPage> {
    const response = await privateClient.get<MyForumPostPage>(
        `${FORUM_POSTS_ENDPOINT}/mine`,
        { params: { page, size: FORUM_PAGE_SIZE } }
    );
    return response.data;
}

/** GET /forum/posts/mine/status-counts — tổng số bài của tôi theo từng trạng thái */
export async function getMyForumPostStatusCounts(): Promise<
    ForumPostStatusCount[]
> {
    const response = await privateClient.get<ForumPostStatusCount[]>(
        `${FORUM_POSTS_ENDPOINT}/mine/status-counts`
    );
    return response.data;
}

/** GET /forum/posts/{postId}/author-profile — hồ sơ tác giả công khai của bài */
export async function getForumPostAuthorProfile(
    postId: string
): Promise<ForumAuthorProfile> {
    const response = await privateClient.get<ForumAuthorProfile>(
        `${FORUM_POSTS_ENDPOINT}/${postId}/author-profile`
    );
    return response.data;
}

/** GET /forum/topics/popular — chủ đề có nhiều bài nhất */
export async function getPopularForumTopics(
    limit: number = 10
): Promise<ForumTopicCount[]> {
    const response = await privateClient.get<ForumTopicCount[]>(
        '/forum/topics/popular',
        { params: { limit } }
    );
    return response.data;
}

export async function getForumPost(postId: string): Promise<ForumPost> {
    const response = await privateClient.get<ForumPost>(
        `${FORUM_POSTS_ENDPOINT}/${postId}`
    );
    return response.data;
}

export async function createForumPost(
    body: CreateForumPostInput
): Promise<ForumPost> {
    const response = await privateClient.post<ForumPost>(
        FORUM_POSTS_ENDPOINT,
        body
    );
    return response.data;
}

export async function updateForumPost(
    postId: string,
    body: UpdateForumPostInput
): Promise<ForumPost> {
    const response = await privateClient.put<ForumPost>(
        `${FORUM_POSTS_ENDPOINT}/${postId}`,
        body
    );
    return response.data;
}

export async function deleteForumPost(postId: string): Promise<void> {
    await privateClient.delete(`${FORUM_POSTS_ENDPOINT}/${postId}`);
}
