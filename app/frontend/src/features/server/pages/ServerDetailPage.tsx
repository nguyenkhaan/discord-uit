import { ServerOff } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { ChatPanel } from '@/features/chat/components/ChatPanel';
import { useServerChat } from '@/features/chat/chat.hooks';
import {
    extractSharedImages,
    extractSharedLinks,
} from '@/features/chat/chat.utils';
import { InviteStatusMessage } from '@/features/server/components/InviteStatusMessage';
import { ServerInviteModal } from '@/features/server/components/ServerInviteModal';
import { ServerDetailHeader } from '@/features/server/components/ServerDetailHeader';
import { ServerSidePanel } from '@/features/server/components/ServerSidePanel';
import { useServerMembers } from '@/features/server/server-member.hooks';
import { useServer } from '@/features/server/server.hooks';
import { getServerStatus } from '@/features/server/server.status';
import type { ServerStatus } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

const LOCKED_REASONS: Partial<Record<ServerStatus, string>> = {
    LOCKED: 'Server đã bị khóa, tạm thời không thể gửi tin nhắn.',
    CLOSED: 'Server đã đóng, không thể gửi tin nhắn.',
};

const UNKNOWN_SENDER = 'Thành viên đã rời';

export default function ServerDetailPage() {
    const { serverId = '' } = useParams<{ serverId: string }>();
    const { user } = useAuth();
    // Mobile: cột phải mở dạng overlay; desktop: cột phải hiện sẵn, có thể ẩn.
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [isPanelHidden, setIsPanelHidden] = useState(false);
    const [isInviteOpen, setIsInviteOpen] = useState(false);

    const serverQuery = useServer(serverId);
    const membersQuery = useServerMembers(serverId);
    const chat = useServerChat(serverId, user?.id);

    const memberNames = useMemo(() => {
        const names = new Map<string, string>();
        membersQuery.data?.forEach((member) => {
            if (member.userId)
                names.set(member.userId, member.fullName || 'Chưa đặt tên');
        });
        return names;
    }, [membersQuery.data]);

    const memberAvatars = useMemo(() => {
        const avatars = new Map<string, string>();
        membersQuery.data?.forEach((member) => {
            if (member.userId && member.avatarUrl) {
                avatars.set(member.userId, member.avatarUrl);
            }
        });
        return avatars;
    }, [membersQuery.data]);

    const getSenderName = useCallback(
        (userId: string) =>
            memberNames.get(userId) ??
            (userId === user?.id ? user.fullName : UNKNOWN_SENDER),
        [memberNames, user]
    );

    const getSenderAvatar = useCallback(
        (userId: string) =>
            memberAvatars.get(userId) ??
            (userId === user?.id ? user.avatarUrl : undefined),
        [memberAvatars, user]
    );

    // Id các owner, để owner không thu hồi tin của owner khác
    const ownerIds = useMemo(() => {
        const ids = new Set<string>();
        membersQuery.data?.forEach((member) => {
            if (member.isOwner && member.userId) ids.add(member.userId);
        });
        return ids;
    }, [membersQuery.data]);

    const isOwnerUser = useCallback(
        (userId: string) => ownerIds.has(userId),
        [ownerIds]
    );

    const sharedLinks = useMemo(
        () => extractSharedLinks(chat.messages),
        [chat.messages]
    );
    const sharedImages = useMemo(
        () => extractSharedImages(chat.messages),
        [chat.messages]
    );

    if (serverQuery.isPending) {
        return (
            <div
                aria-busy="true"
                className="h-[calc(100dvh-4rem)] animate-pulse bg-surface"
            />
        );
    }

    if (serverQuery.isError) {
        return (
            <div className="mx-auto mt-10 max-w-md rounded-2xl bg-surface p-8 shadow-e2">
                <InviteStatusMessage
                    description="Server có thể đã bị xóa, hoặc bạn không còn là thành viên."
                    icon={ServerOff}
                    title="Không mở được server"
                />
            </div>
        );
    }

    const server = serverQuery.data;

    function togglePanel() {
        if (window.matchMedia('(min-width: 1024px)').matches) {
            setIsPanelHidden((hidden) => !hidden);
        } else {
            setIsPanelOpen((open) => !open);
        }
    }

    return (
        <div className="relative flex h-[calc(100dvh-4rem)] w-full overflow-hidden bg-app">
            <div className="flex min-w-0 flex-1 flex-col">
                <ServerDetailHeader
                    getSenderName={getSenderName}
                    isPanelOpen={isPanelOpen || !isPanelHidden}
                    serverId={serverId}
                    onTogglePanel={togglePanel}
                    server={server}
                />
                {/* Đổi server thì tạo lại khung chat, bỏ tin đang trả lời */}
                <ChatPanel
                    chat={chat}
                    key={serverId}
                    currentUserId={user?.id}
                    getSenderAvatar={getSenderAvatar}
                    getSenderName={getSenderName}
                    isOwnerUser={isOwnerUser}
                    isServerOwner={server.myRole === 'OWNER'}
                    lockedReason={LOCKED_REASONS[getServerStatus(server)]}
                    serverName={server.name}
                />
            </div>

            {isPanelOpen && (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 z-10 bg-scrim lg:hidden"
                    onClick={() => setIsPanelOpen(false)}
                />
            )}
            <div
                className={cn(
                    'absolute inset-y-0 right-0 z-20 w-full max-w-sm border-l border-line shadow-e3 lg:static lg:z-auto lg:w-80 lg:shadow-none',
                    isPanelOpen ? 'block' : 'hidden',
                    !isPanelHidden && 'lg:block'
                )}
            >
                <ServerSidePanel
                    currentUserId={user?.id}
                    getSenderName={getSenderName}
                    isMembersError={membersQuery.isError}
                    isMembersLoading={membersQuery.isPending}
                    members={membersQuery.data ?? []}
                    onClose={() => setIsPanelOpen(false)}
                    onInvite={() => setIsInviteOpen(true)}
                    onRetryMembers={() => void membersQuery.refetch()}
                    server={server}
                    sharedImages={sharedImages}
                    sharedLinks={sharedLinks}
                />
            </div>
            <ServerInviteModal
                server={isInviteOpen ? server : null}
                onClose={() => setIsInviteOpen(false)}
            />
        </div>
    );
}
