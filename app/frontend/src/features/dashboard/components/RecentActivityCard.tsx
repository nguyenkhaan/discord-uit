import { Link } from 'react-router-dom';

import type { ActivityView, DashboardQueryState } from '@/features/dashboard/dashboard.type';

import { DashboardCardState, PersonAvatar, RichTextView, SectionCard } from './shared';

interface RecentActivityCardProps extends DashboardQueryState {
    activities: ActivityView[];
}

/** Tin nhắn mới nhất của mọi người trong các server của tôi */
export function RecentActivityCard({ activities, isPending, isError }: RecentActivityCardProps) {
    return (
        <SectionCard title="Hoạt động gần đây" viewAllTo="/servers">
            <DashboardCardState
                emptyText="Chưa có hoạt động nào trong các server của bạn."
                isEmpty={activities.length === 0}
                isError={isError}
                isPending={isPending}
                rows={4}
            >
                <ul className="divide-y divide-line-subtle">
                    {activities.map(({ id, actorName, message, time, to }) => (
                        <li key={id} className="py-1 first:pt-0 last:pb-0">
                            <Link
                                to={to}
                                className="flex items-start gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                            >
                                <PersonAvatar name={actorName} />
                                <div className="min-w-0 flex-1">
                                    <p
                                        className="line-clamp-2 break-words text-sm text-foreground"
                                        title={message.map((part) => part.text).join('')}
                                    >
                                        <RichTextView parts={message} />
                                    </p>
                                    <p className="mt-1 text-xs text-muted">{time}</p>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </DashboardCardState>
        </SectionCard>
    );
}
