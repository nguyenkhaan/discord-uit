import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/common/Input';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { CreateServerModal } from '@/features/server/components/CreateServerModal';
import { ServerCard } from '@/features/server/components/ServerCard';
import {
    useAcceptDirectInviteMutation,
    useDeclineDirectInviteMutation,
    useMyDirectInvites,
} from '@/features/server/server-invite.hooks';
import { useServerList } from '@/features/server/server.hooks';
import { formatForumTime } from '@/features/forum/forum.utils';
import type { MyDirectInviteResponse } from '@/features/server/server.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

function InviteCard({ invite }: { invite: MyDirectInviteResponse }) {
    const accept = useAcceptDirectInviteMutation();
    const decline = useDeclineDirectInviteMutation();
    const busy = accept.isPending || decline.isPending;
    const onError = (error: unknown) =>
        showToast(
            getApiErrorMessage(
                error,
                {
                    403: 'Bạn không có quyền phản hồi lời mời này.',
                    404: 'Lời mời hoặc server không còn tồn tại.',
                    409: 'Bạn đã là thành viên của server này.',
                    410: 'Lời mời đã hết hạn hoặc không còn hiệu lực.',
                },
                'Không thể phản hồi lời mời. Vui lòng thử lại.'
            )
        );
    return (
        <Card
            as="article"
            padding="none"
            className="flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap"
        >
            {invite.groupImageUrl ? (
                <img
                    src={invite.groupImageUrl}
                    alt=""
                    className="h-[84px] w-full rounded-[10px] object-cover sm:w-[180px]"
                />
            ) : (
                <PlaceholderPic
                    seed={invite.serverId || invite.serverName || ''}
                    className="h-[84px] w-full rounded-[10px] sm:w-[180px]"
                />
            )}
            <div className="min-w-0 flex-1">
                <p className="text-caption text-faint">
                    Lời mời từ {invite.invitedBy || 'thành viên'}
                    {invite.createdAt &&
                    !Number.isNaN(Date.parse(invite.createdAt))
                        ? ` · ${formatForumTime(invite.createdAt)}`
                        : ''}
                </p>
                <h2 className="mt-1 text-base font-bold text-strong">
                    {invite.serverName || 'Server'}
                </h2>
                {invite.memberCount != null && (
                    <p className="mt-0.5 text-caption text-muted tabular-nums">
                        {invite.memberCount} thành viên
                    </p>
                )}
            </div>
            <div className="flex gap-2">
                <Button
                    variant="secondary"
                    disabled={busy || !invite.inviteId}
                    onClick={() =>
                        invite.inviteId &&
                        decline.mutate(invite.inviteId, {
                            onSuccess: () => showToast('Đã từ chối lời mời.'),
                            onError,
                        })
                    }
                >
                    Từ chối
                </Button>
                <Button
                    disabled={busy || !invite.inviteId}
                    onClick={() =>
                        invite.inviteId &&
                        accept.mutate(invite.inviteId, {
                            onSuccess: ({ serverName }) =>
                                showToast(
                                    `Đã tham gia ${serverName || 'server'}.`
                                ),
                            onError,
                        })
                    }
                >
                    Chấp nhận
                </Button>
            </div>
        </Card>
    );
}

export default function ServerListPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [createOpen, setCreateOpen] = useState(false);
    const servers = useServerList();
    const invites = useMyDirectInvites();
    const overview = useHomeOverview();
    const query = searchParams.get('q') || '';
    const matches = (servers.data ?? []).filter((server) =>
        server.name
            ?.toLocaleLowerCase('vi')
            .includes(query.trim().toLocaleLowerCase('vi'))
    );
    const pendingInvites = (invites.data ?? []).filter(
        (invite) => !invite.status || invite.status === 'PENDING'
    );
    const activeCallByServerId = new Map(
        (overview.data?.activeCalls ?? [])
            .filter((call) => Boolean(call.serverId))
            .map((call) => [call.serverId!, call] as const)
    );

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-4 md:px-8 md:py-6">
            <div className="flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                    <h1 className="text-title font-bold text-strong">
                        Server của tôi
                    </h1>
                    <p className="text-label text-muted">
                        {servers.isPending
                            ? 'Đang tải server'
                            : servers.isError
                              ? 'Không tải được server'
                              : `${servers.data?.length ?? 0} server`}
                        {!invites.isPending &&
                            !invites.isError &&
                            ` · ${pendingInvites.length} lời mời đang chờ`}
                    </p>
                </div>
                <div className="w-full sm:w-[260px]">
                    <Input
                        aria-label="Lọc theo tên"
                        placeholder="Lọc theo tên…"
                        value={query}
                        startIcon={
                            <Search
                                size={16}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                        }
                        onChange={(event) => {
                            const next = new URLSearchParams(searchParams);
                            if (event.target.value)
                                next.set('q', event.target.value);
                            else next.delete('q');
                            setSearchParams(next, { replace: true });
                        }}
                    />
                </div>
                <Button onClick={() => setCreateOpen(true)}>
                    <Plus aria-hidden="true" size={16} strokeWidth={1.6} />
                    Tạo server
                </Button>
            </div>
            {invites.isPending ? (
                <Skeleton className="h-[110px]" />
            ) : invites.isError ? (
                <div className="text-label text-neg" role="alert">
                    Không tải được lời mời.{' '}
                    <button
                        type="button"
                        className="underline"
                        onClick={() => void invites.refetch()}
                    >
                        Thử lại
                    </button>
                </div>
            ) : (
                pendingInvites.map((invite) => (
                    <InviteCard key={invite.inviteId} invite={invite} />
                ))
            )}
            {servers.isPending ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-[300px]" />
                    ))}
                </div>
            ) : servers.isError ? (
                <div
                    role="alert"
                    className="rounded-xl border border-line bg-surface p-6 text-center text-neg"
                >
                    Không tải được danh sách server.{' '}
                    <button
                        type="button"
                        className="underline"
                        onClick={() => void servers.refetch()}
                    >
                        Thử lại
                    </button>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {matches.map(
                        (server) =>
                            server.id && (
                                <ServerCard
                                    key={server.id}
                                    server={server}
                                    live={
                                        overview.data?.callingServerIds?.includes(
                                            server.id
                                        ) ?? false
                                    }
                                    activeCall={activeCallByServerId.get(
                                        server.id
                                    )}
                                />
                            )
                    )}
                    {matches.length === 0 && (
                        <EmptyState
                            title={
                                query.trim()
                                    ? 'Không tìm thấy server'
                                    : 'Chưa có server nào'
                            }
                            description={
                                query.trim()
                                    ? 'Thử tìm bằng tên khác.'
                                    : 'Tạo server để bắt đầu kết nối.'
                            }
                            action={
                                !query.trim() && (
                                    <Button onClick={() => setCreateOpen(true)}>
                                        Tạo server
                                    </Button>
                                )
                            }
                        />
                    )}
                    <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="flex min-h-[300px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-control text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        <span className="grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
                            <Plus
                                aria-hidden="true"
                                size={16}
                                strokeWidth={1.6}
                            />
                        </span>
                        <span className="font-semibold text-strong">
                            Tạo server mới
                        </span>
                        <span className="text-label text-faint">
                            Cho nhóm đồ án, lớp học hay CLB
                        </span>
                    </button>
                </div>
            )}
            <CreateServerModal
                isOpen={createOpen}
                onClose={() => setCreateOpen(false)}
            />
        </div>
    );
}
