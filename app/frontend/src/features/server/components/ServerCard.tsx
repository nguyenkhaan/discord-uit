import { Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { Card } from '@/components/common/Card';
import { Pill } from '@/components/common/Pill';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import type { HomeActiveCall } from '@/features/dashboard/dashboard.type';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import type { ServerResponse } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

export function ServerCard({
    server,
    live,
    activeCall,
}: {
    server: ServerResponse;
    live: boolean;
    activeCall?: HomeActiveCall;
}) {
    const name = server.name || 'Server';
    const seed = server.id || name;
    const href = `/servers/${server.id}`;
    const duration = useCallDuration(live ? activeCall?.startedAt : undefined);
    return (
        <Card
            as="article"
            padding="none"
            interactive
            className="overflow-hidden"
        >
            <div className="relative">
                <PlaceholderPic seed={seed} className="h-[132px] w-full" />
                {live && (
                    <span className="absolute top-3 left-3 inline-flex h-5 items-center rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white tabular-nums">
                        LIVE
                        {activeCall?.participantCount != null &&
                            ` · ${activeCall.participantCount} người`}
                        {duration && ` · ${duration}`}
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
                            className="box-content size-[60px] rounded-[17px] border-4 border-surface"
                        />
                    ) : (
                        <PlaceholderPic
                            seed={seed}
                            variant="server"
                            className="box-content size-[60px] rounded-[17px] border-4 border-surface"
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
                <p className="mt-0.5 line-clamp-2 min-h-9 text-caption text-muted">
                    {server.description || 'Chưa có mô tả.'}
                </p>
                <div className="mt-3 flex items-center gap-2">
                    {(server.memberPreviews?.length ?? 0) > 0 && (
                        <div aria-hidden="true" className="flex">
                            {server.memberPreviews!.slice(0, 4).map((member, i) => (
                                <UserAvatar
                                    key={member.userId ?? i}
                                    name={member.fullName || 'Thành viên'}
                                    src={member.avatarUrl}
                                    size={24}
                                    className={cn(
                                        'shadow-[0_0_0_2px_var(--surface)]',
                                        i > 0 && '-ml-2'
                                    )}
                                />
                            ))}
                        </div>
                    )}
                    <span className="text-caption text-faint tabular-nums">
                        {server.memberCount != null
                            ? `${server.memberCount} thành viên`
                            : 'Chưa có số thành viên'}
                    </span>
                    <Link
                        to={live ? `${href}/call` : href}
                        target={live ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        className={buttonVariants({
                            size: 'sm',
                            variant: live ? 'primary' : 'secondary',
                            shape: live ? 'pill' : 'default',
                            className: 'ml-auto',
                        })}
                    >
                        {live ? (
                            <>
                                <Phone
                                    aria-hidden="true"
                                    size={13}
                                    strokeWidth={1.6}
                                />
                                Tham gia
                            </>
                        ) : (
                            'Mở'
                        )}
                    </Link>
                </div>
            </div>
        </Card>
    );
}
