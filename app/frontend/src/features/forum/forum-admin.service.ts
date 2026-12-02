import { privateClient } from '@/api/client';
import type {
    AdminForumPostDetail,
    AdminForumPostFilter,
    AdminForumPostPage,
    ForumIdentityReveal,
    ForumIdentityRevealRequest,
    ForumModerationAction,
    ForumPostStatusCount,
    ModerateForumPostRequest,
} from '@/features/forum/forum.type';

const ADMIN_FORUM_POSTS_ENDPOINT = '/admin/forum/posts';
const ADMIN_FORUM_IDENTITY_ENDPOINT = '/admin/forum/identity-reveals';
const ADMIN_FORUM_COMMENTS_ENDPOINT = '/admin/forum/comments';

export const ADMIN_FORUM_PAGE_SIZE = 10;

/** GET /admin/forum/posts — page phía BE bắt đầu từ 0 */
export async function listAdminForumPosts(
    filter: AdminForumPostFilter
): Promise<AdminForumPostPage> {
    const response = await privateClient.get<AdminForumPostPage>(
        ADMIN_FORUM_POSTS_ENDPOINT,
        {
            params: {
                q: filter.q || undefined,
                status: filter.status === 'ALL' ? undefined : filter.status,
                page: filter.page - 1,
                size: ADMIN_FORUM_PAGE_SIZE,
            },
        }
    );
    return response.data;
}

export async function getAdminForumPostStatusCounts(): Promise<
    ForumPostStatusCount[]
> {
    const response = await privateClient.get<ForumPostStatusCount[]>(
        `${ADMIN_FORUM_POSTS_ENDPOINT}/status-counts`
    );
    return response.data;
}

export async function getAdminForumPost(
    postId: string
): Promise<AdminForumPostDetail> {
    const response = await privateClient.get<AdminForumPostDetail>(
        `${ADMIN_FORUM_POSTS_ENDPOINT}/${postId}`
    );
    return response.data;
}

/** POST /admin/forum/posts/{id}/approve|reject|remove */
export async function moderateForumPost(
    postId: string,
    action: ForumModerationAction,
    reason?: string
): Promise<AdminForumPostDetail> {
    const body: ModerateForumPostRequest = { reason };
    const response = await privateClient.post<AdminForumPostDetail>(
        `${ADMIN_FORUM_POSTS_ENDPOINT}/${postId}/${action}`,
        body
    );
    return response.data;
}

/** POST /admin/forum/identity-reveals — BE ghi nhật ký kiểm toán trước khi trả */
export async function revealForumIdentity(
    request: ForumIdentityRevealRequest
): Promise<ForumIdentityReveal> {
    const response = await privateClient.post<ForumIdentityReveal>(
        ADMIN_FORUM_IDENTITY_ENDPOINT,
        request
    );
    return response.data;
}

/** POST /admin/forum/comments/{id}/remove — lý do bắt buộc */
export async function removeForumComment(
    commentId: string,
    reason: string
): Promise<void> {
    const body: ModerateForumPostRequest = { reason };
    await privateClient.post(
        `${ADMIN_FORUM_COMMENTS_ENDPOINT}/${commentId}/remove`,
        body
    );
}
