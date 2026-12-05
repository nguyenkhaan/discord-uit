import {
    CornerDownRight,
    Pencil,
    Reply,
    Trash2,
    VenetianMask,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ForumCommentForm } from '@/features/forum/components/ForumCommentForm';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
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

    return (
        <article
            aria-label={
                comment.deleted
                    ? 'Bình luận đã bị xoá'
                    : `Bình luận của ${name}`
            }
            className={cn(
                'flex scroll-mt-24 gap-3 rounded-lg outline-none transition-colors focus:bg-brand-subtle/60',
                isReply && 'pl-4 sm:pl-11'
            )}
            data-timeline-index={timelineIndex}
            id={forumCommentElementId(comment.id)}
            tabIndex={-1}
        >
            <div className="shrink-0">
                {comment.deleted ? (
                    <span
                        aria-hidden="true"
                        className="block size-8 rounded-full bg-surface-subtle"
                    />
                ) : comment.anonymous ? (
                    <span
                        aria-hidden="true"
                        className="grid size-8 place-items-center rounded-full bg-heading text-on-brand"
                    >
                        <VenetianMask className="size-4" />
                    </span>
                ) : (
                    <UserAvatar name={name} size={32} />
                )}
            </div>

            <div className="min-w-0 flex-1">
                {comment.deleted ? (
                    <p className="rounded-lg border border-dashed border-line px-3 py-2 text-body-sm italic text-muted">
                        Bình luận đã bị xoá.
                    </p>
                ) : (
                    <>
                        <div className="rounded-xl bg-raised px-3.5 py-2.5">
                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                <span className="font-semibold text-heading">
                                    {name}
                                </span>
                                {comment.anonymous && (
                                    <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-xs text-muted">
                                        Ẩn danh
                                    </span>
                                )}
                                {comment.byPostAuthor && (
                                    <span className="rounded bg-brand-subtle px-1.5 py-0.5 text-xs font-medium text-brand">
                                        Tác giả
                                    </span>
                                )}
                                {comment.mine && (
                                    <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-xs text-foreground-secondary">
                                        Bạn
                                    </span>
                                )}
                                <time
                                    className="text-caption text-muted"
                                    dateTime={comment.createdAt}
                                >
                                    {formatForumTime(comment.createdAt)}
                                </time>
                                {comment.edited && (
                                    <span className="text-caption text-muted">
                                        (đã sửa)
                                    </span>
                                )}
                            </p>
                            {replyToName && (
                                <p className="mt-0.5 flex items-center gap-1 text-caption text-muted">
                                    <CornerDownRight
                                        aria-hidden="true"
                                        className="size-3.5"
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
                                <p className="mt-1 whitespace-pre-wrap break-words text-body text-foreground">
                                    {comment.content}
                                </p>
                            )}
                        </div>
                        {!isEditing && (
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                                <ForumReactionButtons
                                    onChange={(next) =>
                                        reactionMutation.mutate(next)
                                    }
                                    size="sm"
                                    summary={comment.reactions}
                                />
                                <Button
                                    className="min-h-8 px-2 text-caption"
                                    onClick={() => onReply(comment)}
                                    size="md"
                                    variant="ghost"
                                >
                                    <Reply
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                    Trả lời
                                </Button>
                                {comment.mine && (
                                    <>
                                        <Button
                                            className="min-h-8 px-2 text-caption"
                                            onClick={() => setIsEditing(true)}
                                            size="md"
                                            variant="ghost"
                                        >
                                            <Pencil
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            Sửa
                                        </Button>
                                        <Button
                                            className="min-h-8 px-2 text-caption text-feedback-danger hover:bg-danger-subtle hover:text-feedback-danger"
                                            onClick={() =>
                                                setIsDeleteOpen(true)
                                            }
                                            size="md"
                                            variant="ghost"
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            Xoá
                                        </Button>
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
                            <span
                                className="mt-2 block text-feedback-danger"
                                role="alert"
                            >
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
