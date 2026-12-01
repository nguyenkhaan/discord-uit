import { useMemo } from 'react';

import { useAuth } from '@/context/useAuth';
import { MyServersCard } from '@/features/dashboard/components/MyServersCard';
import { NotificationsCard } from '@/features/dashboard/components/NotificationsCard';
import { QuickLinksGrid } from '@/features/dashboard/components/QuickLinksGrid';
import { RecentActivityCard } from '@/features/dashboard/components/RecentActivityCard';
import { SuggestedDocumentsCard } from '@/features/dashboard/components/SuggestedDocumentsCard';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import type { ActivityView, NotificationView } from '@/features/dashboard/dashboard.type';
import { toActivityView, toNotificationView } from '@/features/dashboard/dashboard.utils';
import { usePublicDocumentsQuery } from '@/features/documents/document.hooks';
import { useGetNotifications, useUnreadNotificationCount } from '@/features/notification/notification.hooks';
import { useServerList } from '@/features/server/server.hooks';

const HOME_SERVER_LIMIT = 5;
const HOME_NOTIFICATION_REQUEST = { page: 0, size: 5 };
const HOME_DOCUMENT_FILTER = { limit: 4 };

/** Trang chủ: server, truy cập nhanh, thông báo, hoạt động gần đây và gợi ý tài liệu */
export default function HomePage() {
    const { user } = useAuth();
    const userName = user?.fullName ?? 'bạn';

    const serversQuery = useServerList();
    const overviewQuery = useHomeOverview();
    const notificationsQuery = useGetNotifications({ request: HOME_NOTIFICATION_REQUEST });
    const unreadQuery = useUnreadNotificationCount();
    const documentsQuery = usePublicDocumentsQuery(HOME_DOCUMENT_FILTER);

    const servers = (serversQuery.data ?? []).slice(0, HOME_SERVER_LIMIT);
    const callingServerIds = useMemo(
        () => new Set(overviewQuery.data?.callingServerIds ?? []),
        [overviewQuery.data]
    );
    const notifications = useMemo(
        () =>
            (notificationsQuery.data?.notifications ?? [])
                .map((notification) => toNotificationView(notification))
                .filter((view): view is NotificationView => view !== null),
        [notificationsQuery.data]
    );
    const activities = useMemo(
        () =>
            (overviewQuery.data?.recentActivities ?? [])
                .map((activity) => toActivityView(activity))
                .filter((view): view is ActivityView => view !== null),
        [overviewQuery.data]
    );

    return (
        <div className="mx-auto w-full max-w-7xl space-y-5 py-4 sm:py-6">
            <header>
                <h1 className="text-2xl font-bold text-heading sm:text-3xl">
                    Chào {userName} <span aria-hidden="true">👋</span>
                </h1>
                <p className="mt-1 text-sm text-foreground-secondary sm:text-base">
                    Chào mừng bạn trở lại với UIT Connect. Cùng học hỏi, chia sẻ và phát triển!
                </p>
            </header>

            {/* Hàng 1: Server của tôi | 4 ô truy cập nhanh (2x2) */}
            <div className="grid gap-5 lg:grid-cols-2">
                <MyServersCard
                    callingServerIds={callingServerIds}
                    isError={serversQuery.isError}
                    isPending={serversQuery.isPending}
                    servers={servers}
                />
                <QuickLinksGrid />
            </div>

            {/* Hàng 2: Thông báo mới (full width) */}
            <NotificationsCard
                isError={notificationsQuery.isError}
                isPending={notificationsQuery.isPending}
                notifications={notifications}
                unreadCount={unreadQuery.data?.unreadCount ?? 0}
            />

            {/* Hàng 3: Hoạt động gần đây | Gợi ý tài liệu */}
            <div className="grid gap-5 lg:grid-cols-2">
                <RecentActivityCard
                    activities={activities}
                    isError={overviewQuery.isError}
                    isPending={overviewQuery.isPending}
                />
                <SuggestedDocumentsCard
                    documents={documentsQuery.data ?? []}
                    isError={documentsQuery.isError}
                    isPending={documentsQuery.isPending}
                />
            </div>
        </div>
    );
}
