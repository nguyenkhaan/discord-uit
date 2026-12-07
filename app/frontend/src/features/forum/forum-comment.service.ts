import { privateClient } from '@/api/client';
import type {
    CreateForumCommentRequest,
    ForumComment,
    ForumCommentList,
    UpdateForumCommentRequest,
} from '@/features/forum/forum.type';

/** GET /forum/posts/{postId}/comments — cũ đến mới */
export async function listForumComments(
    postId: string
): Promise<ForumCommentList> {
    const response = await privateClient.get<ForumCommentList>(
        `/forum/posts/${postId}/comments`
    );
    return response.data;
}

/** Bình luận hoặc trả lời (parentId) */
export async function createForumComment(
    postId: string,
    body: CreateForumCommentRequest
): Promise<ForumComment> {
    const response = await privateClient.post<ForumComment>(
        `/forum/posts/${postId}/comments`,
        body
    );
    return response.data;
}

export async function updateForumComment(
    commentId: string,
    body: UpdateForumCommentRequest
): Promise<ForumComment> {
    const response = await privateClient.put<ForumComment>(
        `/forum/comments/${commentId}`,
        body
    );
    return response.data;
}

export async function deleteForumComment(commentId: string): Promise<void> {
    await privateClient.delete(`/forum/comments/${commentId}`);
}
