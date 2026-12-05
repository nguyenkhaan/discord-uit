import {
    Check,
    CheckCheck,
    FileText,
    Mail,
    Megaphone,
    MessageCircle,
    Trash2,
    X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ServerInvitationActions } from '@/features/notification/components/ServerInvitationActions';
import type { NotificationResponse } from '@/features/notification/notification.type';
import { notificationDestination } from '@/features/notification/notification.utils';
import { cn } from '@/lib/utils';
import { hueFromString } from '@/lib/hue';

interface NotificationCardProps {
    notification: NotificationResponse;
    isDeleting: boolean;
    isMarkingAsRead: boolean;
    onDelete: (id: string) => void;
    onMarkAsRead: (id: string) => void;
}
const formatter = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
});
export function NotificationCard({
    notification,
    isDeleting,
    isMarkingAsRead,
    onDelete,
    onMarkAsRead,
}: NotificationCardProps) {
    const unread = !notification.readAt;
    const id = notification.id;
    const date = notification.createdAt
        ? new Date(notification.createdAt)
        : null;
    const dateLabel =
        date && !Number.isNaN(date.getTime())
            ? formatter.format(date)
            : 'Không rõ thời gian';
    const destination = notificationDestination(notification);
    const markRead = () => {
        if (unread && id && !isMarkingAsRead) onMarkAsRead(id);
    };
    const Icon =
        notification.kind === 'SERVER_INVITATION'
            ? Mail
            : notification.kind === 'DOCUMENT_REJECTED'
              ? X
              : notification.kind === 'FORUM_POST_APPROVED'
                ? MessageCircle
                : notification.kind === 'ADMIN_MESSAGE'
                  ? Megaphone
                  : notification.kind === 'DOCUMENT_STATUS_CHANGED'
                    ? Check
                    : FileText;
    const body = (
        <>
            <span className="block text-label leading-6 text-default">
                {notification.content?.trim() || 'Thông báo không có nội dung.'}
            </span>
            <time
                className="mt-0.5 block text-caption text-faint"
                dateTime={notification.createdAt}
            >
                {dateLabel}
            </time>
        </>
    );
    return (
        <article
            aria-label={unread ? 'Thông báo chưa đọc' : 'Thông báo đã đọc'}
            className={cn(
                'flex items-start gap-3.5 border-b border-rule px-4 py-3.5 last:border-b-0 hover:bg-hovered',
                unread ? 'bg-accent-soft' : 'bg-surface'
            )}
        >
            <span className="relative shrink-0">
                {notification.kind === 'SERVER_INVITATION' ? (
                    <UserAvatar
                        name="Thành viên"
                        hue={hueFromString(
                            notification.actorUserId || 'Thành viên'
                        )}
                        size={44}
                    />
                ) : (
                    <span className="grid size-11 place-items-center rounded-full bg-accent-soft">
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 36 36"
                            aria-label="UIT Connect"
                        >
                            <rect
                                width="36"
                                height="36"
                                rx="10"
                                fill="#2453D6"
                            />
                            <path
                                d="M11 10v9a7 7 0 0 0 14 0v-9"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                            <circle cx="25" cy="10" r="2.6" fill="#fff" />
                        </svg>
                    </span>
                )}
                <span
                    className={cn(
                        'absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-2 border-surface text-on-accent',
                        notification.kind === 'DOCUMENT_REJECTED'
                            ? 'bg-neg-fill'
                            : notification.kind === 'DOCUMENT_STATUS_CHANGED' ||
                                notification.kind === 'FORUM_POST_APPROVED'
                              ? 'bg-pos'
                              : 'bg-accent'
                    )}
                >
                    <Icon aria-hidden="true" className="size-3" />
                </span>
            </span>
            <div className="min-w-0 flex-1">
                {destination ? (
                    <Link
                        to={destination}
                        onClick={markRead}
                        className="block rounded text-left focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        {body}
                    </Link>
                ) : (
                    <button
                        type="button"
                        onClick={markRead}
                        className="block w-full rounded text-left focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        {body}
                    </button>
                )}
                {notification.kind === 'SERVER_INVITATION' &&
                    notification.relatedEntityId && (
                        <ServerInvitationActions
                            inviteId={notification.relatedEntityId}
                        />
                    )}
            </div>
            {notification.relatedEntityId &&
            notification.kind === 'DOCUMENT_STATUS_CHANGED' ? (
                <DocumentThumb
                    fileName=""
                    className="hidden w-11 shrink-0 sm:block"
                />
            ) : (
                notification.relatedEntityId && (
                    <PlaceholderPic
                        seed={notification.relatedEntityId}
                        className={cn(
                            'hidden shrink-0 rounded-lg sm:flex',
                            notification.kind === 'SERVER_INVITATION'
                                ? 'h-14 w-[88px]'
                                : 'size-14'
                        )}
                    />
                )
            )}
            {id && (
                <div className="flex shrink-0 items-center gap-0.5">
                    {unread && (
                        <Button
                            aria-label="Đánh dấu thông báo đã đọc"
                            disabled={isMarkingAsRead}
                            onClick={() => onMarkAsRead(id)}
                            size="icon"
                            variant="ghost"
                        >
                            <CheckCheck aria-hidden="true" className="size-4" />
                        </Button>
                    )}
                    <Button
                        aria-label="Xóa thông báo"
                        disabled={isDeleting}
                        onClick={() => onDelete(id)}
                        size="icon"
                        variant="ghost"
                    >
                        <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                </div>
            )}
        </article>
    );
}
