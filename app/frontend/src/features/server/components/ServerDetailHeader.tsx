import { ArrowLeft, PanelRight, Phone, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { useActiveCall } from '@/features/call/hooks/useActiveCall';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { getServerStatus } from '@/features/server/server.status';
import type { ServerResponse } from '@/features/server/server.type';

interface ServerDetailHeaderProps {
    server: ServerResponse;
    serverId: string;
    isPanelOpen: boolean;
    onTogglePanel: () => void;
}

/** Header của khung chat server (U10): ảnh, tên, số thành viên, gọi, tìm kiếm, bật/tắt cột phải. */
export function ServerDetailHeader({
    server,
    serverId,
    isPanelOpen,
    onTogglePanel,
}: ServerDetailHeaderProps) {
    const overview = useHomeOverview();
    const live = Boolean(overview.data?.callingServerIds?.includes(serverId));
    const overviewCall = overview.data?.activeCalls?.find(
        (call) => call.serverId === serverId
    );
    const activeCall = useActiveCall(live ? serverId : '', 15000);
    const participantCount =
        activeCall.data?.participantCount ?? overviewCall?.participantCount;
    const duration = useCallDuration(
        live ? (activeCall.data?.startedAt ?? overviewCall?.startedAt) : undefined
    );
    const liveMeta = [
        participantCount != null ? `${participantCount} người` : null,
        duration || null,
    ]
        .filter(Boolean)
        .join(' · ');
    const canCall = getServerStatus(server) === 'ACTIVE';

    return (
        <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line px-3 md:px-6">
            <Link
                aria-label="Quay lại danh sách server"
                to="/servers"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent md:hidden"
            >
                <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.6} />
            </Link>
            {server.groupImageUrl ? (
                <ServerAvatar
                    imageUrl={server.groupImageUrl}
                    name={server.name}
                    className="size-8 rounded-[9px]"
                />
            ) : (
                <PlaceholderPic
                    seed={serverId}
                    variant="server"
                    className="size-8 rounded-[9px]"
                />
            )}
            <div className="flex min-w-0 flex-1 flex-col">
                <h1 className="truncate font-semibold text-strong">
                    {server.name || 'Server chưa đặt tên'}
                </h1>
                <p className="text-caption text-faint">
                    {server.memberCount != null
                        ? server.onlineMemberCount != null
                            ? `${server.memberCount} thành viên · ${server.onlineMemberCount} đang online`
                            : `${server.memberCount} thành viên`
                        : 'Chưa có số thành viên'}
                </p>
            </div>
            {canCall ? (
                <Link
                    className={buttonVariants({ size: 'sm', shape: 'pill' })}
                    to={`/servers/${serverId}/call`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Phone aria-hidden="true" size={13} strokeWidth={1.6} />
                    <span className="hidden tabular-nums sm:inline">
                        {live
                            ? liveMeta
                                ? `Tham gia cuộc gọi · ${liveMeta}`
                                : 'Tham gia cuộc gọi'
                            : 'Bắt đầu cuộc gọi'}
                    </span>
                    <span className="sm:hidden">Gọi</span>
                </Link>
            ) : (
                <Button disabled size="sm" shape="pill">
                    <Phone aria-hidden="true" size={13} strokeWidth={1.6} />
                    Gọi
                </Button>
            )}
            <Button
                aria-label="Tìm trong cuộc trò chuyện"
                title="Tìm trong cuộc trò chuyện (sắp có)"
                disabled
                size="sm"
                variant="ghost"
                className="w-7 px-0"
            >
                <Search aria-hidden="true" size={16} strokeWidth={1.6} />
            </Button>
            <Button
                aria-expanded={isPanelOpen}
                aria-label="Ẩn/hiện bảng thông tin server"
                onClick={onTogglePanel}
                size="sm"
                variant="ghost"
                className="w-7 px-0"
            >
                <PanelRight aria-hidden="true" size={16} strokeWidth={1.6} />
            </Button>
        </header>
    );
}
