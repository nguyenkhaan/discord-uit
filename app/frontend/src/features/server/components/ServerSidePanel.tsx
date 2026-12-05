import { Phone, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Card } from '@/components/common/Card';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useActiveCall } from '@/features/call/hooks/useActiveCall';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import type {
    SharedChatImage,
    SharedChatLink,
} from '@/features/chat/chat.utils';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { ServerManageMenu } from '@/features/server/components/ServerManageMenu';
import { ServerMediaSection } from '@/features/server/components/ServerMediaSection';
import { ServerMembersTab } from '@/features/server/components/ServerMembersTab';
import type {
    ServerMemberResponse,
    ServerResponse,
} from '@/features/server/server.type';
import { cn } from '@/lib/utils';

interface ServerSidePanelProps {
    server: ServerResponse;
    members: ServerMemberResponse[];
    isMembersLoading: boolean;
    isMembersError: boolean;
    onRetryMembers: () => void;
    currentUserId?: string;
    sharedLinks: SharedChatLink[];
    sharedImages: SharedChatImage[];
    getSenderName: (userId: string) => string;
    onInvite: () => void;
    /** Đóng panel trên màn hình nhỏ */
    onClose: () => void;
}

/** Cột phải của server (U10): thẻ server, cuộc gọi đang diễn ra, thành viên, ảnh & tệp. */
export function ServerSidePanel({
    server,
    members,
    isMembersLoading,
    isMembersError,
    onRetryMembers,
    currentUserId,
    sharedLinks,
    sharedImages,
    getSenderName,
    onInvite,
    onClose,
}: ServerSidePanelProps) {
    const overview = useHomeOverview();
    const serverId = server.id ?? '';
    const live = Boolean(
        serverId && overview.data?.callingServerIds?.includes(serverId)
    );
    const overviewCall = serverId
        ? overview.data?.activeCalls?.find((call) => call.serverId === serverId)
        : undefined;
    const activeCall = useActiveCall(live ? serverId : '', 15000);
    const participantCount =
        activeCall.data?.participantCount ?? overviewCall?.participantCount;
    const duration = useCallDuration(
        live ? (activeCall.data?.startedAt ?? overviewCall?.startedAt) : undefined
    );
    const callParticipants = activeCall.data?.participants ?? [];
    const seed = server.id || server.name || 'server';

    return (
        <aside
            aria-label="Thông tin server"
            className="flex h-full w-full flex-col overflow-hidden bg-surface"
        >
            <div className="flex items-center justify-end px-2 pt-2 lg:hidden">
                <Button
                    aria-label="Đóng bảng thông tin"
                    onClick={onClose}
                    size="icon"
                    variant="ghost"
                >
                    <X aria-hidden="true" size={18} strokeWidth={1.6} />
                </Button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto p-5">
                <Card padding="none" className="overflow-hidden">
                    <PlaceholderPic seed={seed} className="h-[120px] w-full" />
                    <div className="-mt-7 px-4 pb-4">
                        {server.groupImageUrl ? (
                            <ServerAvatar
                                name={server.name}
                                imageUrl={server.groupImageUrl}
                                size="lg"
                                className="relative box-content size-14 rounded-2xl border-4 border-surface"
                            />
                        ) : (
                            <PlaceholderPic
                                seed={seed}
                                variant="server"
                                className="relative box-content size-14 rounded-2xl border-4 border-surface"
                            />
                        )}
                        <h2 className="mt-2 font-bold text-strong">
                            {server.name || 'Server'}
                        </h2>
                        <p className="text-caption text-muted">
                            {server.description?.trim() ||
                                'Server này chưa có mô tả.'}
                        </p>
                        <div className="mt-2.5 flex gap-2">
                            {server.myRole === 'OWNER' && (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="flex-1"
                                    onClick={onInvite}
                                >
                                    <Plus
                                        aria-hidden="true"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                    Mời
                                </Button>
                            )}
                            <ServerManageMenu server={server} />
                        </div>
                    </div>
                </Card>
                {live && (
                    <Card className="flex flex-col gap-2.5 border-accent">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 items-center rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white">
                                LIVE
                            </span>
                            <span className="text-caption font-semibold text-strong">
                                Cuộc gọi đang diễn ra
                            </span>
                        </div>
                        {(participantCount != null || duration) && (
                            <p className="text-caption text-faint tabular-nums">
                                {participantCount != null
                                    ? `${participantCount} người đang gọi${duration ? ` · ${duration}` : ''}`
                                    : duration}
                            </p>
                        )}
                        <div className="flex items-center gap-2">
                            {callParticipants.length > 0 && (
                                <div aria-hidden="true" className="flex">
                                    {callParticipants
                                        .slice(0, 4)
                                        .map((participant, index) => (
                                            <UserAvatar
                                                key={participant.userId}
                                                name={
                                                    participant.fullName ||
                                                    'Thành viên'
                                                }
                                                src={participant.avatarUrl}
                                                size={24}
                                                className={cn(
                                                    'shadow-[0_0_0_2px_var(--surface)]',
                                                    index > 0 && '-ml-2'
                                                )}
                                            />
                                        ))}
                                </div>
                            )}
                            <Link
                                className={buttonVariants({
                                    size: 'sm',
                                    shape: 'pill',
                                    className: 'ml-auto',
                                })}
                                to={`/servers/${server.id}/call`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Phone
                                    aria-hidden="true"
                                    size={13}
                                    strokeWidth={1.6}
                                />
                                Tham gia
                            </Link>
                        </div>
                    </Card>
                )}
                <section aria-labelledby="server-members">
                    <h2
                        id="server-members"
                        className="mb-3 text-section font-semibold text-strong"
                    >
                        Thành viên · {server.memberCount ?? members.length}
                    </h2>
                    <ServerMembersTab
                        canManage={server.myRole === 'OWNER'}
                        currentUserId={currentUserId}
                        isError={isMembersError}
                        isLoading={isMembersLoading}
                        members={members}
                        onRetry={onRetryMembers}
                        serverId={server.id ?? ''}
                    />
                </section>
                <ServerMediaSection
                    serverId={serverId}
                    getSenderName={getSenderName}
                    sharedImages={sharedImages}
                    sharedLinks={sharedLinks}
                />
            </div>
        </aside>
    );
}
