import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { DashboardQueryState, NotificationView } from '@/features/dashboard/dashboard.type';
import { cn } from '@/lib/utils';

import { toneClasses } from '@/features/dashboard/dashboard.utils';

import { DashboardCardState, RichTextView, SectionCard } from './shared';

interface NotificationsCardProps extends DashboardQueryState {
    notifications: NotificationView[];
    unreadCount: number;
}

/** Thông báo mới nhất; tiêu đề kèm số chưa đọc */
export function NotificationsCard({ notifications, unreadCount, isPending, isError }: NotificationsCardProps) {
    return (
        <SectionCard title={`Thông báo mới (${unreadCount})`} viewAllTo="/notifications">
            <DashboardCardState
                emptyText="Bạn chưa có thông báo nào."
                isEmpty={notifications.length === 0}
                isError={isError}
                isPending={isPending}
            >
                <ul className="divide-y divide-line-subtle rounded-xl border border-line-subtle">
                    {notifications.map(({ id, message, time, icon: Icon, tone, to, unread }) => (
                        <li key={id}>
                            <Link
                                to={to}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-3 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-focus sm:px-4',
                                    unread && 'bg-brand-subtle/40'
                                )}
                            >
                                <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', toneClasses[tone])}>
                                    <Icon aria-hidden="true" className="size-4.5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p
                                        className="line-clamp-2 break-words text-sm text-foreground"
                                        title={message.map((part) => part.text).join('')}
                                    >
                                        <RichTextView parts={message} />
                                        {unread && <span className="sr-only"> (chưa đọc)</span>}
                                    </p>
                                    <p className="mt-0.5 text-xs text-muted sm:hidden">{time}</p>
                                </div>
                                <span className="hidden shrink-0 text-xs text-muted sm:block">{time}</span>
                                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </DashboardCardState>
        </SectionCard>
    );
}
