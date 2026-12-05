import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';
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
    const rootMutation = useCreateForumCommentMutation(postId);
    const replyMutation = useCreateForumCommentMutation(postId);
    const [replyTarget, setReplyTarget] = useState<{
        threadId: string;
        comment: ForumComment;
    } | null>(null);
    const mustBeAnonymous = Boolean(data?.mustCommentAnonymously);
    const threads = buildCommentThreads(data?.comments ?? []);
    const rootError = rootMutation.isError
        ? getApiErrorMessage(
              rootMutation.error,
              CREATE_ERROR_MESSAGES,
              'Không gửi được bình luận. Vui lòng thử lại.'
          )
        : undefined;
    const replyError = replyMutation.isError
        ? getApiErrorMessage(
              replyMutation.error,
              CREATE_ERROR_MESSAGES,
              'Không gửi được bình luận. Vui lòng thử lại.'
          )
        : undefined;

    async function sendRoot(
        content: string,
        anonymous: boolean
    ): Promise<boolean> {
        try {
            await rootMutation.mutateAsync({ content, anonymous });
            return true;
        } catch {
            return false;
        }
    }

    async function sendReply(
        content: string,
        anonymous: boolean,
        parentId: string | undefined
    ): Promise<boolean> {
        try {
            await replyMutation.mutateAsync({ content, anonymous, parentId });
            setReplyTarget(null);
            return true;
        } catch {
            return false;
        }
    }

    function openReply(threadId: string, comment: ForumComment) {
        replyMutation.reset();
        setReplyTarget({ threadId, comment });
    }

    return (
        <section
            id="binh-luan"
            aria-labelledby="forum-comments-title"
            className="flex scroll-mt-20 flex-col gap-4"
        >
            <h2 className="sr-only" id="forum-comments-title">
                Bình luận {data ? `(${data.visibleCount ?? 0})` : ''}
            </h2>

            <div>
                <ForumCommentForm
                    avatarName={user?.fullName?.trim() || 'Bạn'}
                    avatarUrl={user?.avatarUrl}
                    errorMessage={rootError}
                    isPending={rootMutation.isPending}
                    label="Viết bình luận"
                    mustBeAnonymous={mustBeAnonymous}
                    onSubmit={(content, anonymous) =>
                        sendRoot(content, anonymous)
                    }
                    placeholder="Viết bình luận…"
                    showAnonymousOption
                    submitLabel="Gửi"
                />
            </div>

            <div className="flex flex-col gap-4">
                {isLoading && (
                    <div aria-busy="true" className="flex flex-col gap-4">
                        {[0, 1].map((key) => (
                            <div className="flex gap-3" key={key}>
                                <Skeleton className="size-9 rounded-full" />
                                <Skeleton className="h-16 flex-1 rounded-xl" />
                            </div>
                        ))}
                    </div>
                )}
                {isError && (
                    <Notice tone="neg" className="items-center justify-between">
                        <span>Không tải được bình luận.</span>
                        <Button onClick={onRetry} size="sm" variant="secondary">
                            Thử lại
                        </Button>
                    </Notice>
                )}
                {!isLoading && !isError && threads.length === 0 && (
                    <p className="text-label text-muted">
                        Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                    </p>
                )}

                {threads.map((thread) => {
                    const threadId = thread.comment.id ?? '';
                    const isReplying = replyTarget?.threadId === threadId;
                    return (
                        <div className="flex flex-col gap-4" key={threadId}>
                            <ForumCommentItem
                                comment={thread.comment}
                                onReply={(comment) =>
                                    openReply(threadId, comment)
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
                                        openReply(threadId, comment)
                                    }
                                    postId={postId}
                                    replyToName={reply.replyToName}
                                    timelineIndex={timelineIndexes.get(
                                        reply.comment.id ?? ''
                                    )}
                                />
                            ))}
                            {isReplying && replyTarget && (
                                <div className="pl-4 sm:pl-12">
                                    <p className="mb-1.5 text-caption text-muted">
                                        Đang trả lời{' '}
                                        <span className="font-semibold">
                                            {replyTarget.comment.authorName ??
                                                'thành viên'}
                                        </span>
                                    </p>
                                    <ForumCommentForm
                                        autoFocus
                                        errorMessage={replyError}
                                        isPending={replyMutation.isPending}
                                        label="Viết trả lời"
                                        mustBeAnonymous={mustBeAnonymous}
                                        onCancel={() => {
                                            setReplyTarget(null);
                                            replyMutation.reset();
                                        }}
                                        onSubmit={(content, anonymous) =>
                                            sendReply(
                                                content,
                                                anonymous,
                                                replyTarget.comment.id
                                            )
                                        }
                                        placeholder="Viết trả lời... (Ctrl + Enter để gửi, Esc để huỷ)"
                                        showAnonymousOption
                                        submitLabel="Trả lời"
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
