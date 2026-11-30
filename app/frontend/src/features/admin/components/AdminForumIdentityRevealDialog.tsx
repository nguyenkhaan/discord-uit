import { ShieldAlert } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { formatAdminDate, formatAdminTime } from '@/features/admin/admin.utils';
import { useRevealForumIdentityMutation } from '@/features/forum/forum-admin.hooks';
import type { ForumIdentityTarget } from '@/features/forum/forum.type';
import { getApiErrorMessage } from '@/lib/api-error';

const MAX_PURPOSE_LENGTH = 500;

const REVEAL_ERRORS: Partial<Record<number, string>> = {
    400: 'Nội dung này không ẩn danh hoặc mục đích không hợp lệ.',
    403: 'Bạn không có quyền xem danh tính.',
    404: 'Nội dung không còn tồn tại.',
};

interface AdminForumIdentityRevealDialogProps {
    target: ForumIdentityTarget;
    onClose: () => void;
}

/** Xem danh tính tác giả ẩn danh; bắt buộc nhập mục đích, mọi lần xem đều được ghi nhật ký */
export function AdminForumIdentityRevealDialog({
    target,
    onClose,
}: AdminForumIdentityRevealDialogProps) {
    const purposeId = useId();
    const [purpose, setPurpose] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const reveal = useRevealForumIdentityMutation();
    const identity = reveal.data;
    const purposeError =
        submitted && !purpose.trim() ? 'Vui lòng nhập mục đích.' : undefined;

    function close() {
        // Xoá kết quả khỏi bộ nhớ khi đóng
        reveal.reset();
        onClose();
    }

    function confirm() {
        setSubmitted(true);
        if (!purpose.trim()) return;
        reveal.mutate({
            targetType: target.type,
            targetId: target.id,
            purpose: purpose.trim(),
        });
    }

    return (
        <Modal
            footer={
                identity ? (
                    <Button onClick={close} size="compact">
                        Đóng
                    </Button>
                ) : (
                    <>
                        <Button
                            disabled={reveal.isPending}
                            onClick={close}
                            size="compact"
                            variant="secondary"
                        >
                            Hủy
                        </Button>
                        <Button
                            disabled={reveal.isPending}
                            onClick={confirm}
                            size="compact"
                            variant="danger"
                        >
                            {reveal.isPending
                                ? 'Đang xử lý...'
                                : 'Xem danh tính'}
                        </Button>
                    </>
                )
            }
            isCloseDisabled={reveal.isPending}
            isOpen
            onClose={close}
            size="sm"
            title="Xem danh tính ẩn danh"
        >
            <div className="space-y-3">
                <p className="font-semibold text-heading">{target.label}</p>
                {identity ? (
                    <>
                        <dl className="space-y-2 rounded-lg border border-line-subtle p-3 text-sm">
                            <div>
                                <dt className="text-caption text-muted">
                                    Biệt danh
                                </dt>
                                <dd>{identity.alias || 'Ẩn danh'}</dd>
                            </div>
                            <div>
                                <dt className="text-caption text-muted">
                                    Họ tên
                                </dt>
                                <dd className="font-semibold text-heading">
                                    {identity.fullName || 'Chưa đặt tên'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-caption text-muted">
                                    Email
                                </dt>
                                <dd className="break-all">{identity.email}</dd>
                            </div>
                        </dl>
                        <p className="flex items-center gap-2 text-caption text-muted">
                            <ShieldAlert
                                aria-hidden="true"
                                className="size-4 shrink-0"
                            />
                            Đã ghi nhật ký kiểm toán lúc{' '}
                            {identity.revealedAt
                                ? `${formatAdminTime(identity.revealedAt)} ${formatAdminDate(identity.revealedAt)}`
                                : ''}
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-body text-foreground-secondary">
                            Chỉ xem khi cần xử lý vi phạm. Mục đích và thời điểm
                            xem sẽ được ghi vào nhật ký kiểm toán.
                        </p>
                        <div>
                            <label
                                className="mb-1.5 block text-sm font-semibold text-heading"
                                htmlFor={purposeId}
                            >
                                Mục đích{' '}
                                <span className="text-feedback-danger">*</span>
                            </label>
                            <textarea
                                aria-describedby={
                                    purposeError
                                        ? `${purposeId}-error`
                                        : undefined
                                }
                                aria-invalid={Boolean(purposeError)}
                                className="block min-h-24 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-body outline-none focus:border-brand focus:ring-3 focus:ring-focus/20"
                                disabled={reveal.isPending}
                                id={purposeId}
                                maxLength={MAX_PURPOSE_LENGTH}
                                onChange={(event) =>
                                    setPurpose(event.target.value)
                                }
                                placeholder="Ví dụ: xử lý báo cáo quấy rối"
                                value={purpose}
                            />
                            <div className="mt-1 flex justify-between gap-2 text-caption">
                                <span
                                    className="text-feedback-danger"
                                    id={`${purposeId}-error`}
                                    role={purposeError ? 'alert' : undefined}
                                >
                                    {purposeError}
                                </span>
                                <span className="text-muted">
                                    {purpose.length}/{MAX_PURPOSE_LENGTH}
                                </span>
                            </div>
                        </div>
                        {reveal.isError && (
                            <p
                                className="rounded-lg bg-danger-subtle px-3 py-2 text-body-sm text-feedback-danger"
                                role="alert"
                            >
                                {getApiErrorMessage(
                                    reveal.error,
                                    REVEAL_ERRORS,
                                    'Không xem được danh tính. Vui lòng thử lại.'
                                )}
                            </p>
                        )}
                    </>
                )}
            </div>
        </Modal>
    );
}
