import { Megaphone, Search, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAdminAccountsQuery } from '@/features/admin/admin-accounts.hooks';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { useSendNotificationMutation } from '@/features/notification/notification.hooks';

interface SelectedRecipient {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string | null;
}

function readInitialRecipient(): SelectedRecipient | null {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('recipientId')?.trim();
    if (!id) return null;
    return {
        id,
        fullName: params.get('recipientName')?.trim() || 'Người dùng đã chọn',
        email: params.get('recipientEmail')?.trim() || id,
    };
}

export function AdminNotificationForm() {
    const [selectedRecipient, setSelectedRecipient] =
        useState<SelectedRecipient | null>(() => readInitialRecipient());
    const [search, setSearch] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [content, setContent] = useState('');
    const [success, setSuccess] = useState(false);

    const accountsQuery = useAdminAccountsQuery({
        q: search.trim() || undefined,
        page: 0,
        size: 10,
    });
    const { isError, isPending, mutate } = useSendNotificationMutation();

    const accounts = accountsQuery.data?.items ?? [];

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!selectedRecipient?.id || !content.trim()) return;
        setSuccess(false);
        mutate(
            {
                recipientUserId: selectedRecipient.id,
                content: content.trim(),
            },
            {
                onSuccess: () => {
                    setSuccess(true);
                    setSelectedRecipient(null);
                    setSearch('');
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
                    <div className="relative">
                        <label
                            htmlFor="recipient-user-id"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            Người nhận
                        </label>
                        {selectedRecipient ? (
                            <div className="flex items-center gap-3 rounded-lg border border-accent bg-accent-soft/40 px-3 py-2">
                                <UserAvatar
                                    name={selectedRecipient.fullName}
                                    src={selectedRecipient.avatarUrl}
                                    size={32}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-label font-semibold text-strong">
                                        {selectedRecipient.fullName}
                                    </p>
                                    <p className="truncate text-caption text-muted">
                                        {selectedRecipient.email}
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    aria-label="Đổi người nhận"
                                    disabled={isPending}
                                    onClick={() => {
                                        setSelectedRecipient(null);
                                        setDropdownOpen(true);
                                    }}
                                >
                                    <X
                                        aria-hidden="true"
                                        size={16}
                                        strokeWidth={1.6}
                                    />
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Input
                                    id="recipient-user-id"
                                    value={search}
                                    onFocus={() => setDropdownOpen(true)}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setDropdownOpen(true);
                                    }}
                                    placeholder="Tìm người nhận theo tên hoặc email…"
                                    startIcon={
                                        <Search
                                            aria-hidden="true"
                                            size={15}
                                            strokeWidth={1.6}
                                        />
                                    }
                                    disabled={isPending}
                                    autoComplete="off"
                                />
                                {(dropdownOpen || search.trim() !== '') && (
                                    <div
                                        role="listbox"
                                        aria-label="Danh sách người dùng"
                                        className="mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-line bg-surface shadow-e2"
                                    >
                                        {accountsQuery.isPending ? (
                                            <p className="px-3 py-2.5 text-caption text-faint">
                                                Đang tải danh sách người dùng…
                                            </p>
                                        ) : accountsQuery.isError ? (
                                            <p className="px-3 py-2.5 text-caption text-neg">
                                                Không thể tải danh sách người
                                                dùng.
                                            </p>
                                        ) : accounts.length === 0 ? (
                                            <p className="px-3 py-2.5 text-caption text-faint">
                                                Không tìm thấy người dùng phù
                                                hợp.
                                            </p>
                                        ) : (
                                            accounts.map((account) => (
                                                <button
                                                    key={account.id}
                                                    type="button"
                                                    role="option"
                                                    aria-selected={false}
                                                    onClick={() => {
                                                        setSelectedRecipient({
                                                            id: account.id,
                                                            fullName:
                                                                account.fullName,
                                                            email: account.email,
                                                            avatarUrl:
                                                                account.avatarUrl,
                                                        });
                                                        setSearch('');
                                                        setDropdownOpen(false);
                                                    }}
                                                    className="flex w-full items-center gap-2.5 border-b border-rule px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                                                >
                                                    <UserAvatar
                                                        name={account.fullName}
                                                        src={account.avatarUrl}
                                                        size={28}
                                                    />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate text-label font-medium text-strong">
                                                            {account.fullName}
                                                        </span>
                                                        <span className="block truncate text-caption text-faint">
                                                            {account.email}
                                                        </span>
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </>
                        )}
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
                            Không thể gửi thông báo. Hãy kiểm tra người nhận và
                            quyền quản trị rồi thử lại.
                        </p>
                    )}
                    <div className="flex items-center gap-2 border-t border-line pt-3">
                        <span className="mr-auto text-xs text-muted">
                            {selectedRecipient
                                ? `Sẽ gửi tới ${selectedRecipient.fullName}`
                                : 'Sẽ gửi tới 1 người dùng'}
                        </span>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setSelectedRecipient(null);
                                setSearch('');
                                setDropdownOpen(false);
                                setContent('');
                                setSuccess(false);
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={
                                isPending ||
                                !selectedRecipient ||
                                !content.trim()
                            }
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
