import { Clock, Link2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { formatInviteExpiry } from '@/features/server/server-invite.utils';
import type { InviteLinkDetailsResponse } from '@/features/server/server.type';

export function InviteJoinCard({
    invite,
    isJoining,
    errorMessage,
    onJoin,
}: {
    invite: InviteLinkDetailsResponse;
    isJoining: boolean;
    errorMessage?: string;
    onJoin: () => void;
}) {
    const seed = invite.serverId ?? invite.serverName ?? 'server';
    const inviterLabel = invite.inviterName?.trim()
        ? `${invite.inviterName.trim()} đã mời bạn tham gia`
        : 'Bạn được mời tham gia';

    return (
        <div className="overflow-hidden rounded-xl border border-line bg-surface p-5 shadow-e3 sm:p-7">
            <div className="flex items-center gap-4">
                {invite.groupImageUrl ? (
                    <img
                        src={invite.groupImageUrl}
                        alt=""
                        className="size-[76px] shrink-0 rounded-[20px] border border-line object-cover"
                    />
                ) : (
                    <PlaceholderPic
                        seed={seed}
                        variant="server"
                        className="size-[76px] shrink-0 rounded-[20px] border border-line"
                    />
                )}
                <div className="min-w-0 flex-1">
                    <p className="text-caption text-faint">{inviterLabel}</p>
                    <h1 className="mt-1 break-words text-title text-strong">
                        {invite.serverName || 'Server chưa đặt tên'}
                    </h1>
                </div>
            </div>
            {invite.description && (
                <p className="mt-3 text-body text-muted">
                    {invite.description}
                </p>
            )}
            <div className="mt-4 flex flex-wrap gap-4 border-t border-rule pt-3.5 text-caption text-faint">
                {invite.memberCount != null && (
                    <span className="flex items-center gap-1.5 tabular-nums">
                        <Users size={14} strokeWidth={1.6} aria-hidden="true" />
                        {invite.memberCount} thành viên
                    </span>
                )}
                <span className="flex items-center gap-1.5">
                    <Clock size={14} strokeWidth={1.6} aria-hidden="true" />
                    {formatInviteExpiry(invite.expiresAt)}
                </span>
                <span className="flex items-center gap-1.5">
                    <Link2 size={14} strokeWidth={1.6} aria-hidden="true" />
                    Còn{' '}
                    {Math.max(
                        0,
                        (invite.maxUses ?? 0) - (invite.useCount ?? 0)
                    )}{' '}
                    / {invite.maxUses ?? 0} lượt
                </span>
            </div>
            {errorMessage && (
                <p role="alert" className="mt-3 text-label text-neg">
                    {errorMessage}
                </p>
            )}
            <div className="mt-5 flex gap-2">
                <Link
                    to="/home"
                    className={buttonVariants({
                        variant: 'secondary',
                        size: 'lg',
                        className: 'flex-1',
                    })}
                >
                    Để sau
                </Link>
                <Button
                    size="lg"
                    className="flex-1"
                    disabled={isJoining}
                    onClick={onJoin}
                >
                    {isJoining ? 'Đang tham gia...' : 'Tham gia server'}
                </Button>
            </div>
        </div>
    );
}
