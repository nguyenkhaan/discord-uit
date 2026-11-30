import { Check, Trash2, UserSearch, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminForumAnonymousComments } from '@/features/admin/components/AdminForumAnonymousComments';
import { AdminForumIdentityRevealDialog } from '@/features/admin/components/AdminForumIdentityRevealDialog';
import { formatAdminDate, formatAdminTime } from '@/features/admin/admin.utils';
import { ForumContentView } from '@/features/forum/components/ForumContentView';
import { ForumTopicTags } from '@/features/forum/components/ForumTopicTags';
import { useAdminForumPost } from '@/features/forum/forum-admin.hooks';
import {
    FORUM_POST_ADMIN_TONE,
    FORUM_POST_ALLOWED_ACTIONS,
    FORUM_POST_STATUS_META,
} from '@/features/forum/forum.status';
import type {
    ForumIdentityTarget,
    ForumModerationAction,
} from '@/features/forum/forum.type';

interface AdminForumPostDetailModalProps {
    postId: string | null;
    onAction: (action: ForumModerationAction) => void;
    onClose: () => void;
}

function formatDateTime(value: string | undefined): string {
    return value ? `${formatAdminDate(value)} ${formatAdminTime(value)}` : '';
}

/** Xem toàn bộ bài, duyệt/từ chối/gỡ và xem danh tính ẩn danh */
export function AdminForumPostDetailModal({
    postId,
    onAction,
    onClose,
}: AdminForumPostDetailModalProps) {
    const { data, isPending, isError } = useAdminForumPost(postId);
    const post = data?.post;
    const status = post?.status ?? 'PENDING_REVIEW';
    const actions = post ? FORUM_POST_ALLOWED_ACTIONS[status] : [];
    const [revealTarget, setRevealTarget] =
        useState<ForumIdentityTarget | null>(null);

    return (
        <>
            <Modal
                footer={
                    actions.length > 0 ? (
                        <>
                            {actions.includes('remove') && (
                                <Button
                                    onClick={() => onAction('remove')}
                                    size="compact"
                                    variant="ghost"
                                    className="mr-auto text-feedback-danger hover:bg-danger-subtle hover:text-feedback-danger"
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Gỡ bài
                                </Button>
                            )}
                            {actions.includes('reject') && (
                                <Button
                                    onClick={() => onAction('reject')}
                                    size="compact"
                                    variant="secondary"
                                >
                                    <X aria-hidden="true" className="size-4" />
                                    Từ chối
                                </Button>
                            )}
                            {actions.includes('approve') && (
                                <Button
                                    onClick={() => onAction('approve')}
                                    size="compact"
                                >
                                    <Check
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Duyệt
                                </Button>
                            )}
                        </>
                    ) : undefined
                }
                isOpen={postId !== null}
                onClose={() => {
                    setRevealTarget(null);
                    onClose();
                }}
                size="lg"
                title={post?.title ?? 'Chi tiết bài viết'}
            >
                {isPending ? (
                    <div
                        aria-busy="true"
                        className="h-48 animate-pulse rounded-lg bg-surface-subtle"
                    />
                ) : isError || !data ? (
                    <p
                        className="text-body-sm text-feedback-danger"
                        role="alert"
                    >
                        Không tải được bài viết.
                    </p>
                ) : (
                    <div className="space-y-4">
                        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-caption text-muted">
                                    Trạng thái
                                </dt>
                                <dd>
                                    <AdminBadge
                                        tone={FORUM_POST_ADMIN_TONE[status]}
                                        withDot
                                    >
                                        {FORUM_POST_STATUS_META[status].label}
                                    </AdminBadge>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-caption text-muted">
                                    Người đăng
                                </dt>
                                <dd className="font-medium text-heading">
                                    {post?.authorName || 'Thành viên'}
                                    {post?.anonymous && (
                                        <span className="ml-1 text-caption text-muted">
                                            (ẩn danh)
                                        </span>
                                    )}
                                    {post?.anonymous && post.id && (
                                        <Button
                                            className="ml-2"
                                            onClick={() =>
                                                setRevealTarget({
                                                    type: 'FORUM_POST',
                                                    id: post.id ?? '',
                                                    label: `Tác giả bài “${post.title ?? ''}”`,
                                                })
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
                                </dd>
                            </div>
                            <div>
                                <dt className="text-caption text-muted">
                                    Ngày đăng
                                </dt>
                                <dd>{formatDateTime(post?.createdAt)}</dd>
                            </div>
                            <div>
                                <dt className="text-caption text-muted">
                                    Cập nhật
                                </dt>
                                <dd>{formatDateTime(post?.updatedAt)}</dd>
                            </div>
                            {post?.moderatedAt && (
                                <div className="sm:col-span-2">
                                    <dt className="text-caption text-muted">
                                        Kiểm duyệt
                                    </dt>
                                    <dd>
                                        {post.moderatedByName ||
                                            'Quản trị viên'}{' '}
                                        · {formatDateTime(post.moderatedAt)}
                                        {post.moderationReason && (
                                            <span className="mt-1 block text-feedback-danger">
                                                Lý do: {post.moderationReason}
                                            </span>
                                        )}
                                    </dd>
                                </div>
                            )}
                        </dl>
                        <ForumTopicTags topics={post?.topics} />
                        <div className="rounded-lg border border-line-subtle p-4">
                            <ForumContentView content={data.content} />
                        </div>
                        <AdminForumAnonymousComments
                            enabled={status === 'APPROVED'}
                            onReveal={(commentId, alias) =>
                                setRevealTarget({
                                    type: 'COMMENT',
                                    id: commentId,
                                    label: `Bình luận của ${alias}`,
                                })
                            }
                            postId={post?.id ?? ''}
                        />
                    </div>
                )}
            </Modal>
            {revealTarget && (
                <AdminForumIdentityRevealDialog
                    key={`${revealTarget.type}-${revealTarget.id}`}
                    onClose={() => setRevealTarget(null)}
                    target={revealTarget}
                />
            )}
        </>
    );
}
