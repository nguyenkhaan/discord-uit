import type { NotificationResponse } from '@/features/notification/notification.type';

export type NotificationTab =
    'all' | 'unread' | 'invites' | 'moderation' | 'forum';
export function notificationTabOf(
    kind: string | undefined
): Exclude<NotificationTab, 'unread'> {
    switch (kind) {
        case 'SERVER_INVITATION':
            return 'invites';
        case 'DOCUMENT_REJECTED':
        case 'DOCUMENT_STATUS_CHANGED':
        case 'DOCUMENT_REPORTED':
            return 'moderation';
        case 'FORUM_POST_APPROVED':
            return 'forum';
        default:
            return 'all';
    }
}
export function notificationDestination(
    notification: NotificationResponse
): string | undefined {
    if (
        notification.kind === 'FORUM_POST_APPROVED' &&
        notification.relatedEntityId
    )
        return `/forum/${notification.relatedEntityId}`;
    if (
        notification.kind === 'DOCUMENT_REJECTED' ||
        notification.kind === 'DOCUMENT_STATUS_CHANGED'
    ) {
        return notification.relatedEntityId
            ? `/settings?tab=documents&submissionId=${encodeURIComponent(notification.relatedEntityId)}`
            : '/settings?tab=documents';
    }
    return undefined;
}
