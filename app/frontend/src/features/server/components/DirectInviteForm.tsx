import { ChevronRight, Link2, Search } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
    useCreateDirectInviteMutation,
    useInviteLinks,
    useLookupUserMutation,
    useServerPendingDirectInvites,
} from '@/features/server/server-invite.hooks';
import {
    formatInviteExpiry,
    getRedeemableInviteLinks,
} from '@/features/server/server-invite.utils';
import type { UserLookupResponse } from '@/features/server/server.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

interface DirectInviteFormProps {
    serverId: string;
    /** Chuyển sang tab "Link mời" từ dòng tóm tắt link cuối khung. */
    onShowLinks?: () => void;
}

/** Tab "Mời trực tiếp" (U11): tìm tài khoản theo email rồi gửi lời mời. */
export function DirectInviteForm({
    serverId,
    onShowLinks,
}: DirectInviteFormProps) {
    const emailId = useId();
    const [email, setEmail] = useState('');
    const [recipient, setRecipient] = useState<UserLookupResponse | null>(null);
    const [invitedId, setInvitedId] = useState<string | null>(null);
    const links = useInviteLinks(serverId);
    const pendingDirectInvites = useServerPendingDirectInvites(serverId);
    const activeLink = getRedeemableInviteLinks(links.data ?? [])[0];
    const [errorMessage, setErrorMessage] = useState('');
    const lookupUser = useLookupUserMutation();
    const sendInvite = useCreateDirectInviteMutation();

    function handleEmailChange(value: string) {
        setEmail(value);
        // Email đổi thì kết quả tìm cũ không còn đúng
        setRecipient(null);
        setInvitedId(null);
        setErrorMessage('');
    }

    function handleLookup(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail) return;
        setErrorMessage('');
        lookupUser.mutate(trimmedEmail, {
            onSuccess: setRecipient,
            onError: (error) =>
                setErrorMessage(
                    getApiErrorMessage(
                        error,
                        {
                            400: 'Email không hợp lệ.',
                            404: 'Không tìm thấy tài khoản đang hoạt động với email này.',
                        },
                        'Không thể tìm người dùng. Vui lòng thử lại.'
                    )
                ),
        });
    }

    function handleSendInvite() {
        const recipientId = recipient?.userId;
        if (!recipientId) return;
        setErrorMessage('');
        sendInvite.mutate(
            { serverId, recipientId },
            {
                onSuccess: () => {
                    showToast(
                        `Đã gửi lời mời tới ${recipient.fullName || recipient.email || 'người dùng'}.`
                    );
                    setInvitedId(recipientId);
                },
                onError: (error) =>
                    setErrorMessage(
                        getApiErrorMessage(
                            error,
                            {
                                403: 'Chỉ chủ server mới có thể gửi lời mời.',
                                404: 'Không tìm thấy người nhận.',
                                409: 'Người này đã là thành viên hoặc đang có lời mời chờ phản hồi.',
                            },
                            'Không thể gửi lời mời. Vui lòng thử lại.'
                        )
                    ),
            }
        );
    }

    return (
        <div className="flex flex-col gap-3">
            <form onSubmit={handleLookup} role="search">
                <label className="sr-only" htmlFor={emailId}>
                    Email người nhận
                </label>
                <Input
                    autoComplete="off"
                    id={emailId}
                    onChange={(event) => handleEmailChange(event.target.value)}
                    placeholder="Tìm theo email tài khoản…"
                    startIcon={
                        <Search
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    }
                    status={errorMessage ? 'error' : 'default'}
                    type="email"
                    value={email}
                    aria-describedby={`${emailId}-hint`}
                />
                <p
                    id={`${emailId}-hint`}
                    className="mt-1.5 text-caption text-faint"
                >
                    {lookupUser.isPending
                        ? 'Đang tìm…'
                        : 'Nhấn Enter để tìm. Người nhận sẽ thấy lời mời trong mục Thông báo.'}
                </p>
            </form>

            {errorMessage && (
                <p className="text-caption text-neg" role="alert">
                    {errorMessage}
                </p>
            )}

            {recipient && (
                <div className="flex items-center gap-3">
                    <UserAvatar
                        name={
                            recipient.fullName ||
                            recipient.email ||
                            'Thành viên'
                        }
                        src={recipient.avatarUrl}
                        size={36}
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-caption font-semibold text-strong">
                            {recipient.fullName || 'Chưa đặt tên'}
                        </span>
                        <span className="truncate text-caption text-faint">
                            {recipient.email}
                        </span>
                    </div>
                    {invitedId === recipient.userId ? (
                        <Pill tone="neutral">Đã mời</Pill>
                    ) : (
                        <Button
                            disabled={sendInvite.isPending}
                            onClick={handleSendInvite}
                            size="sm"
                        >
                            {sendInvite.isPending ? 'Đang gửi…' : 'Mời'}
                        </Button>
                    )}
                </div>
            )}

            {(pendingDirectInvites.data?.length ?? 0) > 0 && (
                <section
                    aria-label="Lời mời trực tiếp đang chờ"
                    className="space-y-2 border-t border-rule pt-3"
                >
                    <h3 className="text-caption font-semibold text-muted">
                        Lời mời đang chờ ({pendingDirectInvites.data!.length})
                    </h3>
                    <ul className="max-h-40 space-y-2 overflow-y-auto">
                        {pendingDirectInvites.data!.map((item) => {
                            const displayName =
                                item.recipientFullName ||
                                item.recipientEmail ||
                                'Thành viên';
                            return (
                                <li
                                    key={item.inviteId}
                                    className="flex items-center gap-2.5"
                                >
                                    <UserAvatar
                                        name={displayName}
                                        src={item.recipientAvatarUrl}
                                        size={30}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-caption font-medium text-strong">
                                            {displayName}
                                        </p>
                                        {item.recipientEmail && (
                                            <p className="truncate text-caption text-faint">
                                                {item.recipientEmail}
                                            </p>
                                        )}
                                    </div>
                                    <Pill tone="neutral">Đang chờ</Pill>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            <div className="flex items-center gap-2 border-t border-rule pt-3 text-caption text-faint">
                <Link2 size={16} strokeWidth={1.6} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">
                    {activeLink
                        ? `Link mời · ${activeLink.useCount ?? 0} / ${activeLink.maxUses ?? 0} lượt · ${formatInviteExpiry(activeLink.expiresAt).toLowerCase()}`
                        : 'Chưa có link mời đang hoạt động'}
                </span>
                {onShowLinks && (
                    <Button
                        aria-label="Mở tab link mời"
                        onClick={onShowLinks}
                        size="icon"
                        variant="secondary"
                        className="size-7"
                    >
                        <ChevronRight
                            size={14}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    </Button>
                )}
            </div>
        </div>
    );
}
