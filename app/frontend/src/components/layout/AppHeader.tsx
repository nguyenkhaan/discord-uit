import { Bell, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CountBadge } from '@/components/common/CountBadge';
import { CreateMenu } from '@/components/layout/CreateMenu';
import { HeaderSearch } from '@/components/layout/HeaderSearch';
import { ThemeToggleButton } from '@/components/layout/ThemeToggleButton';
import { UserMenu } from '@/components/layout/UserMenu';
import { useUnreadNotificationCount } from '@/features/notification/notification.hooks';
import { cn } from '@/lib/utils';
export function AppHeader({
    hideOnMobile = false,
    onCreateServer,
}: {
    hideOnMobile?: boolean;
    onCreateServer: () => void;
}) {
    const unread = useUnreadNotificationCount();
    return (
        <header
            className={cn(
                'sticky top-0 z-30 h-14 items-center gap-2 border-b border-line bg-surface px-4 md:flex md:h-16 md:gap-3.5 md:px-5',
                hideOnMobile ? 'hidden' : 'flex'
            )}
        >
            <Link
                to="/home"
                className="flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-accent"
                aria-label="UIT Connect - Trang chủ"
            >
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 36 36"
                    aria-hidden="true"
                    className="shrink-0"
                >
                    <rect
                        width="36"
                        height="36"
                        rx="10"
                        className="fill-accent"
                    />
                    <path
                        d="M11 10v9a7 7 0 0 0 14 0v-9"
                        fill="none"
                        className="stroke-on-accent"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <circle
                        cx="25"
                        cy="10"
                        r="2.6"
                        className="fill-on-accent"
                    />
                </svg>
                <span className="whitespace-nowrap text-lg font-bold tracking-[-0.02em] text-strong">
                    UIT Connect
                </span>
            </Link>
            <HeaderSearch />
            <div className="ml-auto flex items-center gap-2 md:ml-0 md:gap-3.5">
                <Link
                    to="/documents"
                    aria-label="Tìm kiếm"
                    className="grid size-9 place-items-center rounded-full border border-line text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent md:hidden"
                >
                    <Search size={17} strokeWidth={1.6} />
                </Link>
                <div className="hidden md:block">
                    <CreateMenu onCreateServer={onCreateServer} />
                </div>
                <div className="hidden md:block">
                    <ThemeToggleButton />
                </div>
                <Link
                    to="/notifications"
                    aria-label="Thông báo"
                    className="relative hidden size-10 place-items-center rounded-full border border-line text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent md:grid"
                >
                    <Bell aria-hidden="true" size={19} strokeWidth={1.6} />
                    <CountBadge
                        count={unread.data?.unreadCount ?? 0}
                        className="absolute -top-1 -right-[5px]"
                    />
                </Link>
                <UserMenu onCreateServer={onCreateServer} />
            </div>
        </header>
    );
}
