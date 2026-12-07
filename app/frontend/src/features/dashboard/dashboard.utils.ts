import {
    Bell,
    CheckCircle2,
    FileText,
    FileX,
    Flag,
    Megaphone,
    UserPlus,
    type LucideIcon,
} from 'lucide-react';

import type {
    ActivityView,
    HomeActivity,
    NotificationView,
    RichText,
    Tone,
} from '@/features/dashboard/dashboard.type';
import { formatForumTime } from '@/features/forum/forum.utils';
import type {
    NotificationKind,
    NotificationResponse,
} from '@/features/notification/notification.type';

const NOTIFICATION_META: Record<
    NotificationKind,
    { label: string; icon: LucideIcon; tone: Tone }
> = {
    SERVER_INVITATION: { label: 'Lời mời vào server', icon: UserPlus, tone: 'blue' },
    ADMIN_MESSAGE: { label: 'Quản trị viên', icon: Megaphone, tone: 'purple' },
    DOCUMENT_REJECTED: { label: 'Tài liệu bị từ chối', icon: FileX, tone: 'red' },
    DOCUMENT_STATUS_CHANGED: { label: 'Tài liệu', icon: FileText, tone: 'green' },
    DOCUMENT_REPORTED: { label: 'Tài liệu bị báo cáo', icon: Flag, tone: 'orange' },
    FORUM_POST_APPROVED: { label: 'Bài viết được duyệt', icon: CheckCircle2, tone: 'teal' },
};

/** Bài được duyệt mở bài viết, tài liệu mở trang tài liệu, còn lại mở trang thông báo */
function notificationLink(notification: NotificationResponse): string {
    if (notification.kind === 'FORUM_POST_APPROVED' && notification.relatedEntityId) {
        return `/forum/${notification.relatedEntityId}`;
    }
    if (notification.kind?.startsWith('DOCUMENT_')) return '/documents';
    return '/notifications';
}

export function toNotificationView(
    notification: NotificationResponse,
    now: Date = new Date()
): NotificationView | null {
    if (!notification.id) return null;
    const meta = notification.kind
        ? NOTIFICATION_META[notification.kind]
        : { label: 'Thông báo', icon: Bell, tone: 'blue' as const };
    const content = notification.content?.trim();
    return {
        id: notification.id,
        message: [
            { text: meta.label, bold: true },
            ...(content ? [{ text: `: ${content}` }] : []),
        ],
        time: formatForumTime(notification.createdAt, now),
        icon: meta.icon,
        tone: meta.tone,
        to: notificationLink(notification),
        unread: !notification.readAt,
    };
}

/** Câu mô tả tin theo loại: tin chữ thì kèm nội dung, tin ảnh / chia sẻ thì chỉ nói hành động */
function activityAction(activity: HomeActivity): RichText {
    switch (activity.kind) {
        case 'IMAGE':
            return [{ text: ' đã gửi một hình ảnh' }];
        case 'SHARED_POST':
            return [{ text: ' đã chia sẻ một bài viết' }];
        case 'SHARED_DOCUMENT':
            return [{ text: ' đã chia sẻ một tài liệu' }];
        default:
            return [{ text: `: ${activity.preview ?? ''}` }];
    }
}

export function toActivityView(
    activity: HomeActivity,
    now: Date = new Date()
): ActivityView | null {
    if (!activity.messageId || !activity.serverId) return null;
    const actorName = activity.actorName || 'Thành viên';
    return {
        id: activity.messageId,
        actorName,
        message: [
            { text: actorName, bold: true },
            { text: ' trong ' },
            { text: activity.serverName || 'server', bold: true },
            ...activityAction(activity),
        ],
        time: formatForumTime(activity.createdAt, now),
        to: `/servers/${activity.serverId}`,
    };
}

const SERVER_COLORS = [
    'bg-emerald-600 text-white',
    'bg-blue-600 text-white',
    'bg-slate-800 text-white',
    'bg-violet-600 text-white',
    'bg-amber-600 text-white',
    'bg-teal-600 text-white',
];

/** Màu ô server cố định theo id để không đổi sau mỗi lần tải */
export function serverColorClass(serverId: string): string {
    let hash = 0;
    for (const char of serverId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return SERVER_COLORS[hash % SERVER_COLORS.length];
}

/** Màu nền + màu icon cho các ô icon nhỏ */
export const toneClasses: Record<Tone, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-amber-50 text-amber-500',
    purple: 'bg-violet-50 text-violet-600',
    red: 'bg-red-50 text-red-500',
    teal: 'bg-teal-50 text-teal-600',
};
