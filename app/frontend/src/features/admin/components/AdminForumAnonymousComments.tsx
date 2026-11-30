import { UserSearch } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useForumComments } from '@/features/forum/forum-comment.hooks';
import { formatForumTime } from '@/features/forum/forum.utils';

interface AdminForumAnonymousCommentsProps {
    postId: string;
    enabled: boolean;
    onReveal: (commentId: string, alias: string) => void;
}

/** Bình luận ẩn danh còn hiện của bài, mỗi dòng có nút xem danh tính */
export function AdminForumAnonymousComments({
    postId,
    enabled,
    onReveal,
}: AdminForumAnonymousCommentsProps) {
    const { data, isPending, isError } = useForumComments(postId, enabled);
    if (!enabled || isPending) return null;
    if (isError) {
        return (
            <p className="text-body-sm text-feedback-danger" role="alert">
                Không tải được bình luận.
            </p>
        );
    }

    const comments = (data.comments ?? []).filter(
        (comment) => comment.anonymous && !comment.deleted
    );
    if (comments.length === 0) return null;

    return (
        <section aria-label="Bình luận ẩn danh" className="space-y-2">
            <h3 className="text-sm font-semibold text-heading">
                Bình luận ẩn danh ({comments.length})
            </h3>
            <ul className="max-h-64 divide-y divide-line-subtle overflow-y-auto rounded-lg border border-line-subtle">
                {comments.map((comment) => (
                    <li
                        className="flex items-start gap-3 px-3 py-2"
                        key={comment.id}
                    >
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-heading">
                                {comment.authorName || 'Ẩn danh'}
                                <span className="ml-2 text-caption font-normal text-muted">
                                    {formatForumTime(comment.createdAt)}
                                </span>
                            </p>
                            <p className="line-clamp-2 text-body-sm text-foreground-secondary">
                                {comment.content}
                            </p>
                        </div>
                        <Button
                            onClick={() =>
                                onReveal(
                                    comment.id ?? '',
                                    comment.authorName || 'Ẩn danh'
                                )
                            }
                            size="compact"
                            variant="ghost"
                        >
                            <UserSearch aria-hidden="true" className="size-4" />
                            Xem danh tính
                        </Button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
