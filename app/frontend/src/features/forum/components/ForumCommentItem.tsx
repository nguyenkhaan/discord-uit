import { CornerDownRight, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ForumCommentForm } from '@/features/forum/components/ForumCommentForm';
import {
    useDeleteForumCommentMutation,
    useUpdateForumCommentMutation,
} from '@/features/forum/forum-comment.hooks';
import { useCommentReactionMutation } from '@/features/forum/forum-reaction.hooks';
import type { ForumComment } from '@/features/forum/forum.type';
import {
    formatForumTime,
    forumCommentElementId,
} from '@/features/forum/forum.utils';
import { cn } from '@/lib/utils';

interface ForumCommentItemProps {
    postId: string;
    comment: ForumComment;
    /** Thứ tự theo thời gian, dùng cho timeline */
    timelineIndex?: number;
    isReply?: boolean;
    replyToName?: string;
    onReply: (comment: ForumComment) => void;
}

/** Một bình luận: tác giả hoặc biệt danh, nội dung, trả lời / sửa / xoá */
export function ForumCommentItem({
    postId,
    comment,
    timelineIndex,
    isReply = false,
    replyToName,
    onReply,
}: ForumCommentItemProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const updateMutation = useUpdateForumCommentMutation(postId);
    const deleteMutation = useDeleteForumCommentMutation(postId);
    const reactionMutation = useCommentReactionMutation(
        postId,
        comment.id ?? ''
    );
    const name = comment.authorName || 'Thành viên';

    async function saveEdit(content: string): Promise<boolean> {
        if (!comment.id) return false;
        try {
            await updateMutation.mutateAsync({
                commentId: comment.id,
                body: { content },
            });
            setIsEditing(false);
            return true;
        } catch {
            return false;
        }
    }

    function confirmDelete() {
        if (!comment.id) return;
        deleteMutation.mutate(comment.id, {
            onSuccess: () => setIsDeleteOpen(false),
        });
    }

    const liked = comment.reactions?.myReaction === 'LIKE';
    const likeCount = comment.reactions?.likeCount ?? 0;
    const actionClass =
        'inline-flex items-center gap-1 rounded text-caption text-faint transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

    return (
        <article
            aria-label={
                comment.deleted
                    ? 'Bình luận đã bị xoá'
                    : `Bình luận của ${name}`
            }
            className={cn(
                'flex scroll-mt-24 items-start gap-3 rounded-xl outline-none transition-colors focus:bg-accent-soft/60',
                isReply && 'ml-6 sm:ml-12'
            )}
            data-timeline-index={timelineIndex}
            id={forumCommentElementId(comment.id)}
            tabIndex={-1}
        >
            {comment.deleted ? (
                <span
                    aria-hidden="true"
                    className="block size-9 shrink-0 rounded-full bg-raised"
                />
            ) : (
                <UserAvatar
                    name={name}
                    src={
                        comment.anonymous ? undefined : comment.authorAvatarUrl
                    }
                    size={36}
                    anonymous={comment.anonymous}
                    className={comment.anonymous ? 'text-[15px]' : undefined}
                />
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                {comment.deleted ? (
                    <p className="rounded-xl border border-dashed border-line px-3.5 py-2.5 text-label text-muted italic">
                        Bình luận đã bị xoá.
                    </p>
                ) : (
                    <>
                        <div className="rounded-xl bg-raised px-3.5 py-2.5">
                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption">
                                <span className="font-semibold text-strong">
                                    {name}
                                </span>
                                {comment.byPostAuthor && (
                                    <Pill tone="accent">Tác giả</Pill>
                                )}
                                {comment.anonymous && (
                                    <Pill tone="neutral">Ẩn danh</Pill>
                                )}
                                {comment.mine && (
                                    <Pill tone="neutral">Bạn</Pill>
                                )}
                                <time
                                    className="text-faint"
                                    dateTime={comment.createdAt}
                                >
                                    {formatForumTime(comment.createdAt)}
                                </time>
                                {comment.edited && (
                                    <span className="text-faint">(đã sửa)</span>
                                )}
                            </p>
                            {replyToName && (
                                <p className="mt-0.5 flex items-center gap-1 text-caption text-muted">
                                    <CornerDownRight
                                        aria-hidden="true"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                    Trả lời {replyToName}
                                </p>
                            )}

                            {isEditing ? (
                                <div className="mt-2">
                                    <ForumCommentForm
                                        autoFocus
                                        errorMessage={
                                            updateMutation.isError
                                                ? 'Không lưu được bình luận. Vui lòng thử lại.'
                                                : undefined
                                        }
                                        initialValue={comment.content ?? ''}
                                        isPending={updateMutation.isPending}
                                        label="Sửa bình luận"
                                        onCancel={() => {
                                            setIsEditing(false);
                                            updateMutation.reset();
                                        }}
                                        onSubmit={(content) =>
                                            saveEdit(content)
                                        }
                                        placeholder="Nội dung bình luận"
                                        showAnonymousOption={false}
                                        submitLabel="Lưu"
                                    />
                                </div>
                            ) : (
                                <p className="mt-0.5 whitespace-pre-wrap break-words text-body text-default">
                                    {comment.content}
                                </p>
                            )}
                        </div>
                        {!isEditing && (
                            <div className="flex flex-wrap items-center gap-4 pl-1.5">
                                <button
                                    type="button"
                                    aria-label={`Thích (${likeCount})`}
                                    aria-pressed={liked}
                                    disabled={reactionMutation.isPending}
                                    onClick={() =>
                                        reactionMutation.mutate(
                                            liked ? null : 'LIKE'
                                        )
                                    }
                                    className={cn(
                                        actionClass,
                                        liked && 'text-accent-ink'
                                    )}
                                >
                                    <ThumbsUp
                                        aria-hidden="true"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                    <span className="tabular-nums">
                                        {likeCount}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onReply(comment)}
                                    className={actionClass}
                                >
                                    Trả lời
                                </button>
                                {comment.mine && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(true)}
                                            className={actionClass}
                                        >
                                            <Pencil
                                                aria-hidden="true"
                                                size={13}
                                                strokeWidth={1.6}
                                            />
                                            Sửa
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsDeleteOpen(true)
                                            }
                                            className={cn(
                                                actionClass,
                                                'hover:text-neg'
                                            )}
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                size={13}
                                                strokeWidth={1.6}
                                            />
                                            Xoá
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            <ConfirmDialog
                confirmLabel="Xoá bình luận"
                description={
                    <>
                        Bình luận sẽ bị ẩn. Nếu đã có người trả lời, chỗ này
                        hiện “Bình luận đã bị xoá” để giữ mạch trả lời.
                        {deleteMutation.isError && (
                            <span className="mt-2 block text-neg" role="alert">
                                Không xoá được bình luận. Vui lòng thử lại.
                            </span>
                        )}
                    </>
                }
                isOpen={isDeleteOpen}
                isPending={deleteMutation.isPending}
                onClose={() => {
                    setIsDeleteOpen(false);
                    deleteMutation.reset();
                }}
                onConfirm={confirmDelete}
                title="Xoá bình luận này?"
                tone="danger"
            />
        </article>
    );
}
