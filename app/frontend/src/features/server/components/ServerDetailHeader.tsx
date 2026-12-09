import { ArrowLeft, PanelRight, Phone, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Input } from '@/components/common/Input';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { useActiveCall } from '@/features/call/hooks/useActiveCall';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import { useChatMessageSearch } from '@/features/chat/chat.hooks';
import {
    chatMessageElementId,
    formatChatTime,
} from '@/features/chat/chat.utils';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { getServerStatus } from '@/features/server/server.status';
import type { ServerResponse } from '@/features/server/server.type';

interface ServerDetailHeaderProps {
    server: ServerResponse;
    serverId: string;
    isPanelOpen: boolean;
    onTogglePanel: () => void;
    getSenderName?: (userId: string) => string;
}

/** Header của khung chat server (U10): ảnh, tên, số thành viên, gọi, tìm kiếm, bật/tắt cột phải. */
export function ServerDetailHeader({
    server,
    serverId,
    isPanelOpen,
    onTogglePanel,
    getSenderName,
}: ServerDetailHeaderProps) {
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchResult = useChatMessageSearch(
        searchOpen ? serverId : '',
        searchQuery
    );
    const overview = useHomeOverview();
    const live = Boolean(overview.data?.callingServerIds?.includes(serverId));
    const overviewCall = overview.data?.activeCalls?.find(
        (call) => call.serverId === serverId
    );
    const activeCall = useActiveCall(live ? serverId : '', 15000);
    const participantCount =
        activeCall.data?.participantCount ?? overviewCall?.participantCount;
    const duration = useCallDuration(
        live
            ? (activeCall.data?.startedAt ?? overviewCall?.startedAt)
            : undefined
    );
    const liveMeta = [
        participantCount != null ? `${participantCount} người` : null,
        duration || null,
    ]
        .filter(Boolean)
        .join(' · ');
    const liveLabel = liveMeta ? `Đang gọi · ${liveMeta}` : 'Đang gọi';
    const canCall = getServerStatus(server) === 'ACTIVE';

    function jumpToMessage(messageId?: string) {
        if (!messageId) return;
        const element = document.getElementById(
            chatMessageElementId(messageId)
        );
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.focus();
        }
    }

    return (
        <div className="relative shrink-0">
            <header className="flex h-[60px] items-center gap-3 border-b border-line px-3 md:px-6">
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
                        aria-label={
                            live
                                ? `Tham gia cuộc gọi đang diễn ra · ${liveLabel}`
                                : undefined
                        }
                        className={buttonVariants({
                            size: 'sm',
                            shape: 'pill',
                            variant: live ? 'live' : 'primary',
                        })}
                        title={
                            live ? 'Tham gia cuộc gọi đang diễn ra' : undefined
                        }
                        to={`/servers/${serverId}/call`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {live ? (
                            <span
                                aria-hidden="true"
                                className="lp-live-dot relative inline-block size-1.5 shrink-0 rounded-full bg-current"
                            />
                        ) : (
                            <Phone
                                aria-hidden="true"
                                size={13}
                                strokeWidth={1.6}
                            />
                        )}
                        <span className="hidden tabular-nums sm:inline">
                            {live ? liveLabel : 'Bắt đầu cuộc gọi'}
                        </span>
                        <span className="sm:hidden">
                            {live ? 'Tham gia' : 'Gọi'}
                        </span>
                    </Link>
                ) : (
                    <Button disabled size="sm" shape="pill">
                        <Phone aria-hidden="true" size={13} strokeWidth={1.6} />
                        Gọi
                    </Button>
                )}
                <Button
                    aria-label="Tìm trong cuộc trò chuyện"
                    aria-expanded={searchOpen}
                    title="Tìm trong cuộc trò chuyện"
                    onClick={() => {
                        setSearchOpen((open) => {
                            if (open) setSearchQuery('');
                            return !open;
                        });
                    }}
                    size="sm"
                    variant={searchOpen ? 'secondary' : 'ghost'}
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
                    <PanelRight
                        aria-hidden="true"
                        size={16}
                        strokeWidth={1.6}
                    />
                </Button>
            </header>
            {searchOpen && (
                <div
                    role="region"
                    aria-label="Tìm kiếm tin nhắn"
                    className="border-b border-line bg-surface px-3 py-2.5 md:px-6"
                >
                    <div className="flex items-center gap-2">
                        <div className="flex-1">
                            <Input
                                aria-label="Nhập từ khóa tìm tin nhắn"
                                autoFocus
                                placeholder="Tìm tin nhắn trong server…"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                startIcon={
                                    <Search
                                        aria-hidden="true"
                                        size={15}
                                        strokeWidth={1.6}
                                    />
                                }
                            />
                        </div>
                        <Button
                            aria-label="Đóng tìm kiếm"
                            onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery('');
                            }}
                            size="icon"
                            variant="ghost"
                        >
                            <X aria-hidden="true" size={16} strokeWidth={1.6} />
                        </Button>
                    </div>
                    {searchQuery.trim() !== '' && (
                        <div className="mt-2 max-h-64 overflow-y-auto">
                            {searchResult.isPending ? (
                                <p className="py-2 text-caption text-faint">
                                    Đang tìm kiếm…
                                </p>
                            ) : searchResult.isError ? (
                                <p className="py-2 text-caption text-neg">
                                    Không thể tìm kiếm tin nhắn.
                                </p>
                            ) : (searchResult.data?.items?.length ?? 0) ===
                              0 ? (
                                <p className="py-2 text-caption text-faint">
                                    Không tìm thấy tin nhắn nào khớp từ khóa.
                                </p>
                            ) : (
                                <>
                                    <p className="mb-1 text-caption text-faint tabular-nums">
                                        {searchResult.data?.totalElements ?? 0}{' '}
                                        kết quả
                                    </p>
                                    <ul className="flex flex-col gap-1">
                                        {searchResult.data?.items?.map(
                                            (item) => (
                                                <li key={item.messageId}>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            jumpToMessage(
                                                                item.messageId
                                                            )
                                                        }
                                                        className="flex w-full flex-col gap-0.5 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                                                    >
                                                        <span className="flex items-center justify-between gap-2 text-caption">
                                                            <span className="truncate font-semibold text-strong">
                                                                {item.senderUserId &&
                                                                getSenderName
                                                                    ? getSenderName(
                                                                          item.senderUserId
                                                                      )
                                                                    : 'Thành viên'}
                                                            </span>
                                                            {item.createdAt && (
                                                                <span className="shrink-0 text-faint tabular-nums">
                                                                    {formatChatTime(
                                                                        item.createdAt
                                                                    )}
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="line-clamp-2 text-label text-default">
                                                            {item.contentText}
                                                        </span>
                                                    </button>
                                                </li>
                                            )
                                        )}
                                    </ul>
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
