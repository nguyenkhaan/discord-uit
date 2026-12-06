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
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ServerInvitationActions } from '@/features/notification/components/ServerInvitationActions';
import type { NotificationResponse } from '@/features/notification/notification.type';
import { notificationDestination } from '@/features/notification/notification.utils';
import { cn } from '@/lib/utils';
import { hueFromString } from '@/lib/hue';
import { formatForumTime } from '@/features/forum/forum.utils';

interface NotificationCardProps {
    notification: NotificationResponse;
    isDeleting: boolean;
    isMarkingAsRead: boolean;
    onDelete: (id: string) => void;
    onMarkAsRead: (id: string) => void;
}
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
            ? formatForumTime(notification.createdAt)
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
    const actorName = notification.actorName?.trim();
    const showActorAvatar =
        Boolean(notification.actorAvatarUrl) ||
        notification.kind === 'SERVER_INVITATION' ||
        (Boolean(actorName) && actorName !== 'Hệ thống');
    const body = (
        <>
            {actorName && (
                <span className="block text-caption font-semibold text-strong">
                    {actorName}
                </span>
            )}
            <span className="block text-body text-default">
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
                'group flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-hovered',
                unread && 'bg-accent-soft'
            )}
        >
            <span className="relative shrink-0">
                {showActorAvatar ? (
                    <UserAvatar
                        name={actorName || 'Thành viên'}
                        src={notification.actorAvatarUrl}
                        hue={hueFromString(
                            notification.actorUserId ||
                                actorName ||
                                'Thành viên'
                        )}
                        size={44}
                    />
                ) : (
                    <span
                        style={{ '--h': 215 } as CSSProperties}
                        className="grid size-11 place-items-center rounded-full bg-[hsl(var(--h)_var(--ph-s)_var(--ph-l))]"
                    >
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
                                className="fill-accent"
                            />
                            <path
                                d="M11 10v9a7 7 0 0 0 14 0v-9"
                                fill="none"
                                className="stroke-white"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                            <circle
                                cx="25"
                                cy="10"
                                r="2.6"
                                className="fill-white"
                            />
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
                    <Icon aria-hidden="true" size={12} strokeWidth={2} />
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
            {notification.thumbnailUrl && (
                <img
                    alt=""
                    src={notification.thumbnailUrl}
                    className={cn(
                        'hidden shrink-0 rounded-lg object-cover sm:block',
                        notification.kind === 'SERVER_INVITATION'
                            ? 'h-14 w-[88px]'
                            : 'size-14'
                    )}
                />
            )}
            {id && (
                <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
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
            {/* Chấm xanh: thông báo chưa đọc; đã đọc thì giữ chỗ để các nút thẳng hàng */}
            <span
                aria-hidden="true"
                className={cn(
                    'size-2.5 shrink-0 self-center rounded-full bg-accent',
                    !unread && 'invisible'
                )}
            />
        </article>
    );
}
