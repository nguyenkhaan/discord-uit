import { privateClient } from '@/api/client';
import type {
    ForumReactionSummary,
    ForumReactionType,
} from '@/features/forum/forum.type';

function reactionPath(target: 'post' | 'comment', id: string): string {
    return target === 'post'
        ? `/forum/posts/${id}/reaction`
        : `/forum/comments/${id}/reaction`;
}

/** PUT để thả/đổi reaction, DELETE để bỏ (reaction = null) */
export async function setForumReaction(
    target: 'post' | 'comment',
    id: string,
    reaction: ForumReactionType | null
): Promise<ForumReactionSummary> {
    const path = reactionPath(target, id);
    const response = reaction
        ? await privateClient.put<ForumReactionSummary>(path, { reaction })
        : await privateClient.delete<ForumReactionSummary>(path);
    return response.data;
}
