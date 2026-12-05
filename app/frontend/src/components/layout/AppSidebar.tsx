import { ChevronDown, Plus } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CountBadge } from '@/components/common/CountBadge';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { MAIN_NAV_ITEMS } from '@/components/layout/navigation';
import { UploadPromoCard } from '@/components/layout/UploadPromoCard';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { usePopularForumTopics } from '@/features/forum/forum.hooks';
import { useUnreadNotificationCount } from '@/features/notification/notification.hooks';
import { useServerList } from '@/features/server/server.hooks';
import { hueFromString } from '@/lib/hue';
import { cn } from '@/lib/utils';
const row =
    'group flex min-h-[42px] min-w-0 items-center gap-3 rounded-[10px] px-3 text-section font-medium text-default transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent';
export function AppSidebar({ onCreateServer }: { onCreateServer: () => void }) {
    const servers = useServerList();
    const overview = useHomeOverview();
    const topics = usePopularForumTopics();
    const unread = useUnreadNotificationCount();
    const live = new Set(overview.data?.callingServerIds ?? []);
    return (
        <nav
            aria-label="Điều hướng chính"
            className="sticky top-16 hidden h-[calc(100dvh-4rem)] self-start w-64 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-surface px-3 py-4 md:flex"
        >
            {MAIN_NAV_ITEMS.map(({ key, label, to, icon: Icon }) => (
                <NavLink
                    key={key}
                    to={to}
                    className={({ isActive }) =>
                        cn(
                            row,
                            isActive &&
                                'bg-accent-soft font-semibold text-accent-ink'
                        )
                    }
                >
                    <Icon
                        aria-hidden="true"
                        size={20}
                        strokeWidth={1.6}
                        className="shrink-0 text-muted group-aria-[current=page]:text-accent-ink"
                    />
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    {key === 'notifications' && (
                        <CountBadge
                            count={unread.data?.unreadCount ?? 0}
                            tone="neutral"
                        />
                    )}
                </NavLink>
            ))}
            <div className="mx-1 my-2.5 h-px bg-line" />
            <div className="flex items-center justify-between px-3 pt-1 pb-1.5 text-label font-bold text-strong">
                Server của tôi
                <ChevronDown size={16} strokeWidth={1.6} aria-hidden="true" />
            </div>
            {servers.isPending ? (
                <div className="space-y-2 px-3 py-2">
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-4/5" />
                </div>
            ) : servers.isError ? (
                <p className="px-3 py-2 text-caption text-neg">
                    Không thể tải server.
                </p>
            ) : (
                (servers.data ?? []).map((server) => (
                    <Link
                        key={server.id}
                        to={`/servers/${server.id}`}
                        className={cn(row, 'min-h-10 text-body')}
                    >
                        {server.groupImageUrl ? (
                            <img
                                alt=""
                                src={server.groupImageUrl}
                                className="size-7 shrink-0 rounded-lg object-cover"
                            />
                        ) : (
                            <PlaceholderPic
                                seed={server.id ?? server.name ?? ''}
                                variant="server"
                                className="size-7 rounded-lg"
                            />
                        )}
                        <span className="min-w-0 flex-1 truncate">
                            {server.name ?? 'Server'}
                        </span>
                        {server.id && live.has(server.id) && (
                            <span className="inline-flex h-5 items-center rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-on-accent">
                                LIVE
                            </span>
                        )}
                    </Link>
                ))
            )}
            <button
                type="button"
                onClick={onCreateServer}
                className={cn(row, 'text-left text-body text-accent-ink')}
            >
                <Plus
                    size={20}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="shrink-0 text-muted"
                />
                Tạo server
            </button>
            <div className="mx-1 my-2.5 h-px bg-line" />
            <div className="flex items-center justify-between px-3 pt-1 pb-1.5 text-label font-bold text-strong">
                Chủ đề theo dõi
                <ChevronDown size={16} strokeWidth={1.6} aria-hidden="true" />
            </div>
            {topics.isPending ? (
                <div className="space-y-2 px-3 py-2">
                    <Skeleton className="h-7 w-4/5" />
                </div>
            ) : topics.isError ? (
                <p className="px-3 py-2 text-caption text-neg">
                    Không thể tải chủ đề.
                </p>
            ) : (
                (topics.data ?? [])
                    .slice(0, 3)
                    .filter((item) => item.topic)
                    .map(({ topic }) => (
                        <Link
                            key={topic}
                            to={`/forum?topic=${encodeURIComponent(topic!)}`}
                            className={cn(row, 'text-body')}
                        >
                            <span
                                aria-hidden="true"
                                style={
                                    {
                                        '--h': hueFromString(topic!),
                                    } as CSSProperties
                                }
                                className="grid size-7 shrink-0 place-items-center rounded-lg bg-[hsl(var(--h)_var(--ph-s)_var(--ph-l))] font-bold text-[hsl(var(--h)_45%_var(--ph-c))]"
                            >
                                #
                            </span>
                            <span className="truncate">{topic}</span>
                        </Link>
                    ))
            )}
            <UploadPromoCard />
        </nav>
    );
}
