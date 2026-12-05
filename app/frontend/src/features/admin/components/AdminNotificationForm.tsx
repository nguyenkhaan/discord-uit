import { Megaphone } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { useSendNotificationMutation } from '@/features/notification/notification.hooks';

export function AdminNotificationForm() {
    const [recipientUserId, setRecipientUserId] = useState('');
    const [content, setContent] = useState('');
    const [success, setSuccess] = useState(false);
    const { isError, isPending, mutate } = useSendNotificationMutation();

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!recipientUserId.trim() || !content.trim()) return;
        setSuccess(false);
        mutate(
            {
                recipientUserId: recipientUserId.trim(),
                content: content.trim(),
            },
            {
                onSuccess: () => {
                    setSuccess(true);
                    setRecipientUserId('');
                    setContent('');
                },
            }
        );
    }

    const field =
        'w-full rounded-md border border-control bg-surface px-3 text-sm text-default focus-visible:outline-2 focus-visible:outline-accent';
    return (
        <div className="p-4 sm:px-8 sm:pt-6">
            <AdminPageHeader
                title="Gửi thông báo"
                description="Thông báo một chiều tới người dùng. Người nhận không trả lời được."
            />
            <div className="flex flex-col items-start gap-8 xl:flex-row xl:gap-10">
                <form
                    onSubmit={handleSubmit}
                    className="flex w-full max-w-[720px] flex-col gap-5"
                >
                    <div>
                        <label
                            htmlFor="recipient-user-id"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            ID người nhận
                        </label>
                        <Input
                            id="recipient-user-id"
                            required
                            value={recipientUserId}
                            onChange={(e) => setRecipientUserId(e.target.value)}
                            placeholder="UUID của người nhận"
                            disabled={isPending}
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="notification-content"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            Nội dung
                        </label>
                        <textarea
                            id="notification-content"
                            className={`${field} min-h-[120px] py-2`}
                            required
                            maxLength={255}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Nhập nội dung cần gửi..."
                            disabled={isPending}
                        />
                        <p className="mt-1 text-xs text-muted">
                            {content.length} / 255 ký tự
                        </p>
                    </div>
                    {success && (
                        <p role="status" className="text-sm text-pos">
                            Đã gửi thông báo thành công!
                        </p>
                    )}
                    {isError && (
                        <p role="alert" className="text-sm text-neg">
                            Không thể gửi thông báo. Hãy kiểm tra ID người nhận
                            và quyền quản trị rồi thử lại.
                        </p>
                    )}
                    <div className="flex items-center gap-2 border-t border-line pt-3">
                        <span className="mr-auto text-xs text-muted">
                            Sẽ gửi tới 1 người dùng
                        </span>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setRecipientUserId('');
                                setContent('');
                                setSuccess(false);
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={isPending}
                        >
                            {isPending ? 'Đang gửi...' : 'Gửi thông báo'}
                        </Button>
                    </div>
                </form>
                <div className="w-full max-w-[520px]">
                    <p className="mb-2 text-xs text-muted">Xem trước</p>
                    <div className="flex gap-3 rounded-lg border border-line bg-surface p-4">
                        <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-accent" />
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-raised text-muted">
                            <Megaphone size={16} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-sm">
                                <strong className="text-strong">
                                    Quản trị viên:
                                </strong>{' '}
                                Thông báo
                            </p>
                            <p className="mt-0.5 break-words text-xs text-muted">
                                {content || 'Nội dung thông báo'}
                            </p>
                            <p className="mt-1 text-xs text-muted">Vừa xong</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
