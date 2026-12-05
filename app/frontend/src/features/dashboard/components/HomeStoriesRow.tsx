import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { HomeOnlinePerson } from '@/features/dashboard/dashboard.type';
import type { ServerResponse } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

/** Hàng story đầu Trang chủ (U01): nút tạo server, server đang hoạt động và thành viên đang online. */
export function HomeStoriesRow({
    servers,
    onlinePeople = [],
    liveIds,
    isPending,
    isError,
    onCreateServer,
}: {
    servers: ServerResponse[];
    onlinePeople?: HomeOnlinePerson[];
    liveIds: ReadonlySet<string>;
    isPending: boolean;
    isError: boolean;
    onCreateServer: () => void;
}) {
    return (
        <Card padding="none" className="overflow-x-auto px-5 py-4">
            <div className="flex w-max gap-5">
                <button
                    type="button"
                    onClick={onCreateServer}
                    className="flex w-[72px] flex-col items-center gap-1.5 rounded-lg text-caption text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <span className="grid size-[70px] place-items-center rounded-full border-2 border-dashed border-line text-muted transition-colors hover:bg-hovered">
                        <Plus size={20} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    Tạo server
                </button>
                {isPending ? (
                    [0, 1, 2].map((key) => (
                        <div
                            key={key}
                            className="flex w-[72px] flex-col items-center gap-1.5"
                        >
                            <Skeleton className="size-[70px] rounded-full" />
                            <Skeleton className="h-3 w-12" />
                        </div>
                    ))
                ) : isError ? (
                    <p className="self-center text-label text-neg">
                        Không thể tải server.
                    </p>
                ) : (
                    <>
                        {servers.map((server) => {
                            const live = Boolean(
                                server.id && liveIds.has(server.id)
                            );
                            return (
                                <Link
                                    key={server.id}
                                    to={`/servers/${server.id}`}
                                    className="flex w-[72px] flex-col items-center gap-1.5 rounded-lg text-caption text-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    <span
                                        className={cn(
                                            'relative inline-flex rounded-full border-2 p-[3px]',
                                            live
                                                ? 'border-accent'
                                                : 'border-line'
                                        )}
                                    >
                                        {server.groupImageUrl ? (
                                            <img
                                                alt=""
                                                src={server.groupImageUrl}
                                                className="size-[60px] rounded-full object-cover"
                                            />
                                        ) : (
                                            <PlaceholderPic
                                                seed={
                                                    server.id ??
                                                    server.name ??
                                                    ''
                                                }
                                                variant="server"
                                                className="size-[60px] rounded-full"
                                            />
                                        )}
                                        {live && (
                                            <span className="absolute -bottom-2 left-1/2 inline-flex h-5 -translate-x-1/2 items-center rounded-[5px] border-2 border-surface bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white">
                                                LIVE
                                            </span>
                                        )}
                                    </span>
                                    <span className="max-w-full truncate">
                                        {server.name}
                                    </span>
                                </Link>
                            );
                        })}
                        {onlinePeople.map((person) => {
                            const displayName =
                                person.fullName?.trim() || 'Thành viên';
                            return (
                                <div
                                    key={person.userId ?? displayName}
                                    className="flex w-[72px] flex-col items-center gap-1.5 text-caption text-default"
                                >
                                    <span className="relative inline-flex rounded-full border-2 border-line p-[3px]">
                                        <UserAvatar
                                            name={displayName}
                                            src={person.avatarUrl}
                                            size={60}
                                            online={Boolean(person.online)}
                                        />
                                    </span>
                                    <span className="max-w-full truncate">
                                        {displayName}
                                    </span>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </Card>
    );
}
