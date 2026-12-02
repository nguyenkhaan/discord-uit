import { Trash2, UserSearch } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { AdminForumDecisionDialog } from '@/features/admin/components/AdminForumDecisionDialog';
import { useRemoveForumCommentMutation } from '@/features/forum/forum-admin.hooks';
import { useForumComments } from '@/features/forum/forum-comment.hooks';
import type { ForumComment } from '@/features/forum/forum.type';
import { formatForumTime } from '@/features/forum/forum.utils';
import { getApiErrorMessage } from '@/lib/api-error';

const REMOVE_ERRORS: Partial<Record<number, string>> = {
    400: 'Vui lòng nhập lý do hợp lệ.',
    404: 'Bình luận không còn tồn tại.',
    409: 'Bình luận đã được gỡ trước đó.',
};

interface AdminForumPostCommentsProps {
    postId: string;
    enabled: boolean;
    onReveal: (commentId: string, alias: string) => void;
}

/** Bình luận còn hiện của bài: gỡ bình luận, xem danh tính bình luận ẩn danh */
export function AdminForumPostComments({
    postId,
    enabled,
    onReveal,
}: AdminForumPostCommentsProps) {
    const { data, isPending, isError } = useForumComments(postId, enabled);
    const removeMutation = useRemoveForumCommentMutation(postId);
    const [removing, setRemoving] = useState<ForumComment | null>(null);

    if (!enabled || isPending) return null;
    if (isError) {
        return (
            <p className="text-body-sm text-feedback-danger" role="alert">
                Không tải được bình luận.
            </p>
        );
    }

    const comments = (data.comments ?? []).filter(
        (comment) => !comment.deleted
    );

    function confirmRemove(reason?: string) {
        if (!removing?.id || !reason) return;
        removeMutation.mutate(
            { commentId: removing.id, reason },
            { onSuccess: () => setRemoving(null) }
        );
    }

    return (
        <section aria-label="Bình luận" className="space-y-2">
            <h3 className="text-sm font-semibold text-heading">
                Bình luận ({comments.length})
            </h3>
            {comments.length === 0 ? (
                <p className="text-body-sm text-muted">Chưa có bình luận.</p>
            ) : (
                <ul className="max-h-72 divide-y divide-line-subtle overflow-y-auto rounded-lg border border-line-subtle">
                    {comments.map((comment) => {
                        const name = comment.authorName || 'Thành viên';
                        return (
                            <li
                                className="flex items-start gap-3 px-3 py-2"
                                key={comment.id}
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-heading">
                                        {name}
                                        {comment.anonymous && (
                                            <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-xs font-normal text-muted">
                                                Ẩn danh
                                            </span>
                                        )}
                                        <span className="text-caption font-normal text-muted">
                                            {formatForumTime(comment.createdAt)}
                                        </span>
                                    </p>
                                    <p className="line-clamp-2 text-body-sm text-foreground-secondary">
                                        {comment.content}
                                    </p>
                                </div>
                                <div className="flex shrink-0 gap-1">
                                    {comment.anonymous && (
                                        <Button
                                            onClick={() =>
                                                onReveal(comment.id ?? '', name)
                                            }
                                            size="compact"
                                            variant="ghost"
                                        >
                                            <UserSearch
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Xem danh tính
                                        </Button>
                                    )}
                                    <Button
                                        className="text-feedback-danger hover:bg-danger-subtle hover:text-feedback-danger"
                                        onClick={() => {
                                            removeMutation.reset();
                                            setRemoving(comment);
                                        }}
                                        size="compact"
                                        variant="ghost"
                                    >
                                        <Trash2
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Gỡ
                                    </Button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            <AdminForumDecisionDialog
                action={removing ? 'removeComment' : null}
                errorMessage={
                    removeMutation.isError
                        ? getApiErrorMessage(
                              removeMutation.error,
                              REMOVE_ERRORS,
                              'Không gỡ được bình luận. Vui lòng thử lại.'
                          )
                        : undefined
                }
                isPending={removeMutation.isPending}
                key={removing?.id ?? 'closed'}
                onClose={() => setRemoving(null)}
                onConfirm={confirmRemove}
                postTitle={removing?.content}
            />
        </section>
    );
}
