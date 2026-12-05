import {
    Bell,
    Clock3,
    FileText,
    Flag,
    LayoutDashboard,
    Layers,
    MessagesSquare,
    Server,
    Settings2,
    Users,
    type LucideIcon,
} from 'lucide-react';

export interface AdminNavigationItem {
    icon: LucideIcon;
    label: string;
    to: string;
    group?: 'Kiểm duyệt' | 'Nội dung' | 'Cộng đồng';
    badgeKey?: 'pendingReports' | 'pendingDocuments' | 'pendingPosts';
}
export const ADMIN_BASE_PATH = '/admin';
export const adminNavigationItems: AdminNavigationItem[] = [
    { icon: LayoutDashboard, label: 'Tổng quan', to: '/admin' },
    {
        icon: Flag,
        label: 'Báo cáo vi phạm',
        to: '/admin/reports',
        group: 'Kiểm duyệt',
        badgeKey: 'pendingReports',
    },
    {
        icon: Clock3,
        label: 'Tài liệu chờ duyệt',
        to: '/admin/documents/list?status=PENDING_REVIEW',
        group: 'Kiểm duyệt',
        badgeKey: 'pendingDocuments',
    },
    {
        icon: MessagesSquare,
        label: 'Diễn đàn',
        to: '/admin/forum',
        group: 'Kiểm duyệt',
        badgeKey: 'pendingPosts',
    },
    {
        icon: FileText,
        label: 'Danh sách tài liệu',
        to: '/admin/documents/list',
        group: 'Nội dung',
    },
    {
        icon: Layers,
        label: 'Collections & tags',
        to: '/admin/documents',
        group: 'Nội dung',
    },
    {
        icon: Users,
        label: 'Tài khoản',
        to: '/admin/accounts',
        group: 'Cộng đồng',
    },
    { icon: Server, label: 'Server', to: '/admin/servers', group: 'Cộng đồng' },
    {
        icon: Bell,
        label: 'Gửi thông báo',
        to: '/admin/notifications',
        group: 'Cộng đồng',
    },
    { icon: Settings2, label: 'Cài đặt', to: '/admin/settings' },
];
export function isAdminNavItemActive(
    item: AdminNavigationItem,
    location: { pathname: string; search: string }
): boolean {
    const [path, search] = item.to.split('?');
    if (location.pathname !== path) return false;
    if (path !== '/admin/documents/list') return true;
    const pending =
        new URLSearchParams(location.search).get('status') === 'PENDING_REVIEW';
    return search ? pending : !pending;
}
