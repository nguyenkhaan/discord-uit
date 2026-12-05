import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CountBadge } from '@/components/common/CountBadge';
import { useUnreadNotificationCount } from '@/features/notification/notification.hooks';

export function NotificationBell() {
    const { data } = useUnreadNotificationCount();
    const count = data?.unreadCount ?? 0;
    return (
        <Link
            to="/notifications"
            aria-label={count ? `Thông báo, ${count} chưa đọc` : 'Thông báo'}
            className="relative grid size-10 place-items-center rounded-lg text-muted hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
        >
            <Bell aria-hidden="true" className="size-5" />
            <CountBadge count={count} className="absolute -right-1 -top-1" />
        </Link>
    );
}
