import { Bell, FileText, Home, MessagesSquare, Server } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { matchPath } from 'react-router-dom';
export const MAIN_NAV_ITEMS: ReadonlyArray<{
    key: 'home' | 'documents' | 'forum' | 'servers' | 'notifications';
    label: string;
    to: string;
    icon: LucideIcon;
}> = [
    { key: 'home', label: 'Trang chủ', to: '/home', icon: Home },
    { key: 'documents', label: 'Tài liệu', to: '/documents', icon: FileText },
    { key: 'forum', label: 'Diễn đàn', to: '/forum', icon: MessagesSquare },
    { key: 'servers', label: 'Server', to: '/servers', icon: Server },
    {
        key: 'notifications',
        label: 'Thông báo',
        to: '/notifications',
        icon: Bell,
    },
];
export function hasOwnMobileHeader(pathname: string) {
    return (
        pathname === '/documents' ||
        Boolean(matchPath('/servers/:serverId', pathname))
    );
}
