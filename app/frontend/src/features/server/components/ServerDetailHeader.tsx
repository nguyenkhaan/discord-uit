import { ArrowLeft, PanelRight, UserPlus, Video } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { getServerStatus } from '@/features/server/server.status';
import type { ServerResponse } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

interface ServerDetailHeaderProps {
    server: ServerResponse;
    serverId: string;
    isPanelOpen: boolean;
    onTogglePanel: () => void;
    onInvite: () => void;
}

export function ServerDetailHeader({
    server,
    serverId,
    isPanelOpen,
    onTogglePanel,
    onInvite,
}: ServerDetailHeaderProps) {
    return (
        <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line bg-surface px-3 md:px-6">
            <Link
                aria-label="Quay lại danh sách server"
                to="/servers"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent md:hidden"
            >
                <ArrowLeft aria-hidden="true" className="size-5" />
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
            <div className="min-w-0 flex-1">
                <h1 className="truncate text-section font-semibold text-strong">
                    {server.name || 'Server chưa đặt tên'}
                </h1>
                <p className="text-caption text-faint">
                    {server.memberCount != null
                        ? `${server.memberCount} thành viên`
                        : 'Chưa có số thành viên'}
                </p>
            </div>
            {server.myRole === 'OWNER' && (
                <Button
                    aria-label="Mời thành viên"
                    onClick={onInvite}
                    size="md"
                    variant="secondary"
                >
                    <UserPlus aria-hidden="true" className="size-4" />
                    <span className="hidden sm:inline">Mời thành viên</span>
                </Button>
            )}
            {getServerStatus(server) === 'ACTIVE' ? (
                <Link
                    aria-label="Vào phòng gọi"
                    className={cn(buttonVariants({ size: 'md' }), 'shrink-0')}
                    to={`/servers/${serverId}/call`}
                    target={'_blank'}
                    rel="noopener noreferrer"
                >
                    <Video aria-hidden="true" className="size-4" />
                    <span className="hidden sm:inline">Bắt đầu gọi</span>
                    <span className="sm:hidden">Gọi</span>
                </Link>
            ) : (
                <Button disabled size="md">
                    <Video aria-hidden="true" className="size-4" />
                    Gọi
                </Button>
            )}
            <Button
                aria-expanded={isPanelOpen}
                aria-label="Mở bảng thành viên và thông tin"
                onClick={onTogglePanel}
                size="icon"
                variant="ghost"
                className="lg:hidden"
            >
                <PanelRight aria-hidden="true" className="size-5" />
            </Button>
        </header>
    );
}
