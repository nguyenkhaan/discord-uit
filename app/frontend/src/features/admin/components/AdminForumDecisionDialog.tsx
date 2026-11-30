import { useId, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import type { ForumModerationAction } from '@/features/forum/forum.type';

const MAX_REASON_LENGTH = 1_000;

/** Thao tác trên bài, hoặc gỡ một bình luận */
export type AdminForumDecisionKind = ForumModerationAction | 'removeComment';

const ACTION_COPY: Record<
    AdminForumDecisionKind,
    {
        title: string;
        description: string;
        confirm: string;
        tone: 'primary' | 'danger';
    }
> = {
    approve: {
        title: 'Duyệt bài viết?',
        description:
            'Bài sẽ hiển thị công khai trên diễn đàn và tác giả nhận được thông báo.',
        confirm: 'Duyệt bài',
        tone: 'primary',
    },
    reject: {
        title: 'Từ chối bài viết?',
        description:
            'Tác giả sẽ thấy lý do và có thể sửa bài để gửi duyệt lại.',
        confirm: 'Từ chối',
        tone: 'danger',
    },
    remove: {
        title: 'Gỡ bài viết?',
        description:
            'Bài bị ẩn khỏi diễn đàn và tác giả không thể sửa bài nữa.',
        confirm: 'Gỡ bài',
        tone: 'danger',
    },
    removeComment: {
        title: 'Gỡ bình luận?',
        description:
            'Bình luận sẽ bị ẩn; nếu đã có người trả lời, chỗ này hiện “Bình luận đã bị xoá” để giữ mạch trả lời. Lý do được ghi vào nhật ký kiểm toán.',
        confirm: 'Gỡ bình luận',
        tone: 'danger',
    },
};

interface AdminForumDecisionDialogProps {
    action: AdminForumDecisionKind | null;
    postTitle?: string;
    isPending: boolean;
    errorMessage?: string;
    onConfirm: (reason?: string) => void;
    onClose: () => void;
}

/** Xác nhận duyệt/từ chối/gỡ; từ chối và gỡ bắt buộc nhập lý do */
export function AdminForumDecisionDialog({
    action,
    postTitle,
    isPending,
    errorMessage,
    onConfirm,
    onClose,
}: AdminForumDecisionDialogProps) {
    const reasonId = useId();
    const [reason, setReason] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const needsReason = action !== null && action !== 'approve';
    const reasonError =
        submitted && needsReason && !reason.trim()
            ? 'Vui lòng nhập lý do.'
            : undefined;

    function close() {
        setReason('');
        setSubmitted(false);
        onClose();
    }

    function confirm() {
        setSubmitted(true);
        if (needsReason && !reason.trim()) return;
        onConfirm(needsReason ? reason.trim() : undefined);
    }

    if (!action) return null;
    const copy = ACTION_COPY[action];

    return (
        <Modal
            footer={
                <>
                    <Button
                        disabled={isPending}
                        onClick={close}
                        size="compact"
                        variant="secondary"
                    >
                        Hủy
                    </Button>
                    <Button
                        disabled={isPending}
                        onClick={confirm}
                        size="compact"
                        variant={copy.tone}
                    >
                        {isPending ? 'Đang xử lý...' : copy.confirm}
                    </Button>
                </>
            }
            isCloseDisabled={isPending}
            isOpen
            onClose={close}
            size="sm"
            title={copy.title}
        >
            <div className="space-y-3">
                {postTitle && (
                    <p className="font-semibold text-heading">“{postTitle}”</p>
                )}
                <p className="text-body text-foreground-secondary">
                    {copy.description}
                </p>
                {needsReason && (
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-semibold text-heading"
                            htmlFor={reasonId}
                        >
                            Lý do{' '}
                            <span className="text-feedback-danger">*</span>
                        </label>
                        <textarea
                            aria-describedby={
                                reasonError ? `${reasonId}-error` : undefined
                            }
                            aria-invalid={Boolean(reasonError)}
                            className="block min-h-24 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-body outline-none focus:border-brand focus:ring-3 focus:ring-focus/20"
                            disabled={isPending}
                            id={reasonId}
                            maxLength={MAX_REASON_LENGTH}
                            onChange={(event) => setReason(event.target.value)}
                            placeholder={
                                action === 'removeComment'
                                    ? 'Lý do được ghi vào nhật ký kiểm toán'
                                    : 'Lý do sẽ được hiển thị cho tác giả'
                            }
                            value={reason}
                        />
                        {reasonError && (
                            <p
                                className="mt-1 text-caption text-feedback-danger"
                                id={`${reasonId}-error`}
                                role="alert"
                            >
                                {reasonError}
                            </p>
                        )}
                    </div>
                )}
                {errorMessage && (
                    <p
                        className="rounded-lg bg-danger-subtle px-3 py-2 text-body-sm text-feedback-danger"
                        role="alert"
                    >
                        {errorMessage}
                    </p>
                )}
            </div>
        </Modal>
    );
}
