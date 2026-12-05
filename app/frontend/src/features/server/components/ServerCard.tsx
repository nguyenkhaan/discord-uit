import { Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Pill } from '@/components/common/Pill';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import type { ServerResponse } from '@/features/server/server.type';

export function ServerCard({
    server,
    live,
}: {
    server: ServerResponse;
    live: boolean;
}) {
    const name = server.name || 'Server';
    const seed = server.id || name;
    const href = `/servers/${server.id}`;
    return (
        <article className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="relative">
                <PlaceholderPic seed={seed} className="h-[132px] w-full" />
                {live && (
                    <span className="absolute left-3 top-3 rounded-full bg-neg px-2 py-1 text-caption font-bold text-on-accent">
                        LIVE
                    </span>
                )}
            </div>
            <div className="px-[18px] pb-[18px]">
                <div className="relative -mt-[30px] flex items-end justify-between gap-2">
                    {server.groupImageUrl ? (
                        <ServerAvatar
                            name={name}
                            imageUrl={server.groupImageUrl}
                            size="lg"
                            className="size-[60px] border-[3px] border-surface"
                        />
                    ) : (
                        <PlaceholderPic
                            seed={seed}
                            variant="server"
                            className="size-[60px] rounded-[17px] border-[3px] border-surface"
                        />
                    )}
                    <div className="flex gap-1">
                        {server.myRole === 'OWNER' && (
                            <Pill tone="accent">Chủ server</Pill>
                        )}
                        {server.status === 'LOCKED' && (
                            <Pill tone="warn">Đã khóa</Pill>
                        )}
                        {server.status === 'CLOSED' && (
                            <Pill tone="warn">Đã đóng</Pill>
                        )}
                    </div>
                </div>
                <h2 className="mt-2.5 text-base font-bold text-strong">
                    <Link
                        to={href}
                        className="hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        {name}
                    </Link>
                </h2>
                <p className="mt-0.5 min-h-10 line-clamp-2 text-label text-muted">
                    {server.description || 'Chưa có mô tả.'}
                </p>
                <div className="mt-3 flex items-center gap-2">
                    <div aria-hidden="true" className="flex -space-x-1.5">
                        {[0, 1, 2, 3].map((i) => (
                            <UserAvatar
                                key={i}
                                name={`${seed}-${i}`}
                                size={24}
                                className="border-2 border-surface"
                            />
                        ))}
                    </div>
                    <span className="text-caption text-faint">
                        {server.memberCount != null
                            ? `${server.memberCount} thành viên`
                            : 'Chưa có số thành viên'}
                    </span>
                    <Link
                        to={live ? `${href}/call` : href}
                        target={live ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        className={
                            live
                                ? 'ml-auto inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-label font-medium text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent'
                                : 'ml-auto rounded-lg border border-control px-3 py-1.5 text-label font-medium text-default hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent'
                        }
                    >
                        {live ? (
                            <>
                                <Phone
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                                Tham gia
                            </>
                        ) : (
                            'Mở'
                        )}
                    </Link>
                </div>
            </div>
        </article>
    );
}
