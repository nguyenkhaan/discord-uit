import { MessageSquare } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/useAuth';
import { ForumCommentForm } from '@/features/forum/components/ForumCommentForm';
import { ForumCommentItem } from '@/features/forum/components/ForumCommentItem';
import { useCreateForumCommentMutation } from '@/features/forum/forum-comment.hooks';
import type {
    ForumComment,
    ForumCommentList,
} from '@/features/forum/forum.type';
import { buildCommentThreads } from '@/features/forum/forum.utils';
import { getApiErrorMessage } from '@/lib/api-error';

const CREATE_ERROR_MESSAGES: Partial<Record<number, string>> = {
    400: 'Bình luận chưa hợp lệ. Vui lòng kiểm tra lại.',
    404: 'Bài viết không còn hiển thị.',
    409: 'Bình luận bạn trả lời đã bị xoá.',
};

interface ForumCommentSectionProps {
    postId: string;
    data: ForumCommentList | undefined;
    isLoading: boolean;
    isError: boolean;
    onRetry: () => void;
    /** Thứ tự theo thời gian của bình luận còn hiện, cho timeline */
    timelineIndexes: Map<string, number>;
}

/** Bình luận và trả lời, 2 tầng */
export function ForumCommentSection({
    postId,
    data,
    isLoading,
    isError,
    onRetry,
    timelineIndexes,
}: ForumCommentSectionProps) {
    const { user } = useAuth();
    const createMutation = useCreateForumCommentMutation(postId);
    const [replyTarget, setReplyTarget] = useState<{
        threadId: string;
        comment: ForumComment;
    } | null>(null);
    const mustBeAnonymous = Boolean(data?.mustCommentAnonymously);
    const threads = buildCommentThreads(data?.comments ?? []);
    const authorName = user?.fullName || 'Bạn';
    // Biệt danh đã có trong bài (từ bình luận ẩn danh trước đó của mình)
    const anonymousName =
        data?.comments?.find(
            (comment) => comment.mine && comment.anonymous && !comment.deleted
        )?.authorName ?? 'Ẩn danh';
    const createError = createMutation.isError
        ? getApiErrorMessage(
              createMutation.error,
              CREATE_ERROR_MESSAGES,
              'Không gửi được bình luận. Vui lòng thử lại.'
          )
        : undefined;

    async function send(
        content: string,
        anonymous: boolean,
        parentId?: string
    ): Promise<boolean> {
        try {
            await createMutation.mutateAsync({ content, anonymous, parentId });
            setReplyTarget(null);
            return true;
        } catch {
            return false;
        }
    }

    return (
        <section
            aria-labelledby="forum-comments-title"
            className="mt-6 rounded-xl border border-line-subtle bg-surface p-5 sm:p-7"
        >
            <h2
                className="flex items-center gap-2 text-lg font-bold text-heading"
                id="forum-comments-title"
            >
                <MessageSquare
                    aria-hidden="true"
                    className="size-5 text-brand"
                />
                Bình luận {data ? `(${data.visibleCount ?? 0})` : ''}
            </h2>

            <div className="mt-4">
                <ForumCommentForm
                    errorMessage={replyTarget ? undefined : createError}
                    isPending={createMutation.isPending && !replyTarget}
                    actionLabel="Bình luận"
                    anonymousName={anonymousName}
                    authorName={authorName}
                    label="Viết bình luận"
                    mustBeAnonymous={mustBeAnonymous}
                    onSubmit={(content, anonymous) => send(content, anonymous)}
                    showAnonymousOption
                    submitLabel="Gửi bình luận"
                />
            </div>

            <div className="mt-6 space-y-5">
                {isLoading && (
                    <div aria-busy="true" className="space-y-3">
                        {[0, 1].map((key) => (
                            <div
                                className="h-16 animate-pulse rounded-lg bg-surface-subtle"
                                key={key}
                            />
                        ))}
                    </div>
                )}
                {isError && (
                    <div
                        className="flex items-center justify-between gap-3 rounded-xl bg-danger-subtle px-4 py-3 text-sm text-feedback-danger"
                        role="alert"
                    >
                        <span>Không tải được bình luận.</span>
                        <Button
                            onClick={onRetry}
                            size="compact"
                            variant="ghost"
                        >
                            Thử lại
                        </Button>
                    </div>
                )}
                {!isLoading && !isError && threads.length === 0 && (
                    <p className="text-body-sm text-muted">
                        Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                    </p>
                )}

                {threads.map((thread) => {
                    const threadId = thread.comment.id ?? '';
                    const isReplying = replyTarget?.threadId === threadId;
                    return (
                        <div
                            className="space-y-3 border-t border-line-subtle pt-4 first:border-t-0 first:pt-0"
                            key={threadId}
                        >
                            <ForumCommentItem
                                comment={thread.comment}
                                onReply={(comment) =>
                                    setReplyTarget({ threadId, comment })
                                }
                                postId={postId}
                                timelineIndex={timelineIndexes.get(threadId)}
                            />
                            {thread.replies.map((reply) => (
                                <ForumCommentItem
                                    comment={reply.comment}
                                    isReply
                                    key={reply.comment.id}
                                    onReply={(comment) =>
                                        setReplyTarget({ threadId, comment })
                                    }
                                    postId={postId}
                                    replyToName={reply.replyToName}
                                    timelineIndex={timelineIndexes.get(
                                        reply.comment.id ?? ''
                                    )}
                                />
                            ))}
                            {isReplying && replyTarget && (
                                <div className="pl-4 sm:pl-11">
                                    <p className="mb-1 text-caption text-muted">
                                        Đang trả lời{' '}
                                        <span className="font-semibold">
                                            {replyTarget.comment.authorName ??
                                                'thành viên'}
                                        </span>
                                    </p>
                                    <ForumCommentForm
                                        actionLabel="Trả lời"
                                        anonymousName={anonymousName}
                                        authorName={authorName}
                                        autoFocus
                                        errorMessage={createError}
                                        isPending={createMutation.isPending}
                                        label="Viết trả lời"
                                        mustBeAnonymous={mustBeAnonymous}
                                        onCancel={() => {
                                            setReplyTarget(null);
                                            createMutation.reset();
                                        }}
                                        onSubmit={(content, anonymous) =>
                                            send(
                                                content,
                                                anonymous,
                                                replyTarget.comment.id
                                            )
                                        }
                                        showAnonymousOption
                                        submitLabel="Gửi trả lời"
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
