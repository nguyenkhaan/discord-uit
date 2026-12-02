import { PhoneCall, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

import { serverColorClass } from '@/features/dashboard/dashboard.utils';
import type { DashboardQueryState } from '@/features/dashboard/dashboard.type';
import type { ServerResponse } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

import { DashboardCardState, SectionCard } from './shared';

interface MyServersCardProps extends DashboardQueryState {
    servers: ServerResponse[];
    callingServerIds: ReadonlySet<string>;
}

/** Server đang tham gia; server có cuộc gọi hiện "Đang gọi" */
export function MyServersCard({ servers, callingServerIds, isPending, isError }: MyServersCardProps) {
    return (
        <SectionCard title="Server của tôi" viewAllTo="/servers">
            <DashboardCardState
                emptyText="Bạn chưa tham gia server nào."
                isEmpty={servers.length === 0}
                isError={isError}
                isPending={isPending}
                rows={4}
            >
                <ul className="space-y-2">
                    {servers.map((server) => {
                        const id = server.id ?? '';
                        const name = server.name ?? 'Server';
                        const isCalling = callingServerIds.has(id);
                        return (
                            <li key={id}>
                                <Link
                                    to={`/servers/${id}`}
                                    className="flex items-center gap-3 rounded-xl border border-line-subtle p-2 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                                >
                                    {server.groupImageUrl ? (
                                        <img src={server.groupImageUrl} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                                    ) : (
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'grid size-12 shrink-0 place-items-center rounded-lg text-lg font-semibold',
                                                serverColorClass(id)
                                            )}
                                        >
                                            {name.trim().charAt(0).toUpperCase()}
                                        </span>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-heading" title={name}>{name}</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                                            <Users aria-hidden="true" className="size-3.5" />
                                            {server.memberCount ?? 0} thành viên
                                        </p>
                                    </div>

                                    {isCalling ? (
                                        <span className="mr-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                            <PhoneCall aria-hidden="true" className="size-3.5" />
                                            Đang gọi
                                        </span>
                                    ) : server.status === 'ACTIVE' ? (
                                        <span className="mr-1 shrink-0 rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-foreground-secondary">
                                            Hoạt động
                                        </span>
                                    ) : (
                                        <span className="mr-1 shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                                            {server.status === 'LOCKED' ? 'Đã khoá' : 'Đã đóng'}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </DashboardCardState>
        </SectionCard>
    );
}
