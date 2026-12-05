import { Clock, Link2 } from 'lucide-react';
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
    return (
        <div className="overflow-hidden rounded-xl bg-surface shadow-e3">
            <PlaceholderPic
                seed={seed}
                className="h-[200px] w-full"
                caption="Ảnh bìa server · 16:6"
            />
            <div className="px-5 pb-7 sm:px-7">
                <div className="relative -mt-9 flex items-end gap-4">
                    {invite.groupImageUrl ? (
                        <img
                            src={invite.groupImageUrl}
                            alt=""
                            className="size-[92px] rounded-[24px] border-4 border-surface object-cover"
                        />
                    ) : (
                        <PlaceholderPic
                            seed={seed}
                            variant="server"
                            className="size-[92px] rounded-[24px] border-4 border-surface"
                        />
                    )}
                    <span className="mb-1.5 text-caption text-faint">
                        Bạn được mời tham gia
                    </span>
                </div>
                <h1 className="mt-3 break-words text-title text-strong">
                    {invite.serverName || 'Server chưa đặt tên'}
                </h1>
                <div className="mt-4 flex flex-wrap gap-4 border-t border-rule pt-3.5 text-caption text-faint">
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
        </div>
    );
}
