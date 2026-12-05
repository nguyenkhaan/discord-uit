import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Tabs } from '@/components/common/Tabs';
import { NotificationCard } from '@/features/notification/components/NotificationCard';
import {
    NotificationEmptyState,
    NotificationErrorState,
    NotificationLoadingState,
} from '@/features/notification/components/NotificationPanelStates';
import {
    useDeleteNotificationMutation,
    useGetNotifications,
    useMarkAsReadMutation,
    useUnreadNotificationCount,
} from '@/features/notification/notification.hooks';
import {
    notificationTabOf,
    type NotificationTab,
} from '@/features/notification/notification.utils';

const VALID_TABS: NotificationTab[] = [
    'all',
    'unread',
    'invites',
    'moderation',
    'forum',
];
export default function NotificationsPage() {
    const [page, setPage] = useState(0);
    const [params, setParams] = useSearchParams();
    const requestedTab = params.get('tab');
    const tab = VALID_TABS.find((value) => value === requestedTab) ?? 'all';
    const query = useGetNotifications({ request: { page, size: 20 } });
    const unreadQuery = useUnreadNotificationCount();
    const mark = useMarkAsReadMutation();
    const remove = useDeleteNotificationMutation();
    const notifications = query.data?.notifications ?? [];
    const unread =
        unreadQuery.data?.unreadCount ??
        notifications.filter((item) => !item.readAt).length;
    const filtered = notifications.filter(
        (item) =>
            tab === 'all' ||
            (tab === 'unread'
                ? !item.readAt
                : notificationTabOf(item.kind) === tab)
    );
    const content = (
        <Card padding="none" className="overflow-hidden py-1">
            {query.isPending ? (
                <NotificationLoadingState />
            ) : query.isError ? (
                <NotificationErrorState onRetry={() => void query.refetch()} />
            ) : filtered.length === 0 ? (
                <NotificationEmptyState />
            ) : (
                filtered.map((notification, index) => (
                    <NotificationCard
                        key={notification.id ?? index}
                        notification={notification}
                        isDeleting={remove.isPending}
                        isMarkingAsRead={mark.isPending}
                        onDelete={(id) => remove.mutate(id)}
                        onMarkAsRead={(id) => mark.mutate(id)}
                    />
                ))
            )}
        </Card>
    );
    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-4 md:px-8 md:py-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-title font-bold text-strong">Thông báo</h1>
                <button
                    type="button"
                    disabled
                    title="Chưa hỗ trợ đánh dấu tất cả đã đọc"
                    className="text-label font-medium text-accent-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Đánh dấu tất cả đã đọc
                </button>
            </div>
            <Tabs<NotificationTab>
                className="[&_[role=tablist]]:overflow-x-auto [&_[role=tab]]:shrink-0 [&_[role=tabpanel]]:pt-0"
                label="Bộ lọc thông báo"
                value={tab}
                onValueChange={(next) => {
                    const updated = new URLSearchParams(params);
                    if (next === 'all') updated.delete('tab');
                    else updated.set('tab', next);
                    setParams(updated);
                    setPage(0);
                }}
                items={[
                    { value: 'all', label: 'Tất cả', content },
                    { value: 'unread', label: `Chưa đọc · ${unread}`, content },
                    { value: 'invites', label: 'Lời mời', content },
                    { value: 'moderation', label: 'Duyệt nội dung', content },
                    { value: 'forum', label: 'Diễn đàn', content },
                ]}
            />
            {(page > 0 || (query.data?.totalPages ?? 0) > 1) && (
                <div className="flex items-center justify-between">
                    <Button
                        variant="secondary"
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                    >
                        Trang trước
                    </Button>
                    <span className="text-label text-muted">
                        Trang {page + 1}
                    </span>
                    <Button
                        variant="secondary"
                        disabled={page + 1 >= (query.data?.totalPages ?? 0)}
                        onClick={() => setPage(page + 1)}
                    >
                        Trang sau
                    </Button>
                </div>
            )}
        </div>
    );
}
