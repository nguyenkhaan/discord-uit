import { useState } from 'react';
import { Button } from '@/components/common/Button';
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
} from '@/features/notification/notification.hooks';
export default function NotificationsPage() {
    const [page, setPage] = useState(0);
    const query = useGetNotifications({ request: { page, size: 20 } });
    const mark = useMarkAsReadMutation();
    const remove = useDeleteNotificationMutation();
    const notifications = query.data?.notifications ?? [];
    return (
        <div className="mx-auto max-w-[680px] p-4 md:p-8">
            <h1 className="mb-4 text-title text-strong">Thông báo</h1>
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
                {query.isPending ? (
                    <NotificationLoadingState />
                ) : query.isError ? (
                    <NotificationErrorState
                        onRetry={() => void query.refetch()}
                    />
                ) : notifications.length === 0 ? (
                    <NotificationEmptyState />
                ) : (
                    notifications.map((notification, index) => (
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
            </div>
            {(page > 0 || (query.data?.totalPages ?? 0) > 1) && (
                <div className="mt-4 flex items-center justify-between">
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
