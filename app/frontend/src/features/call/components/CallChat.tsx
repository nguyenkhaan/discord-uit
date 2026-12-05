import { useCallback, useMemo } from 'react';
import { useAuth } from '@/context/useAuth';
import { useServerChat } from '@/features/chat/chat.hooks';
import { ChatPanel } from '@/features/chat/components/ChatPanel';
import type { ServerMemberResponse } from '@/features/server/server.type';

export function CallChat({
    serverId,
    serverName,
    members,
    isServerOwner,
    lockedReason,
}: {
    serverId: string;
    serverName: string;
    members: ServerMemberResponse[];
    isServerOwner: boolean;
    lockedReason?: string;
}) {
    const { user } = useAuth();
    const chat = useServerChat(serverId, user?.id);
    const names = useMemo(
        () =>
            new Map(
                members.map((member) => [
                    member.userId,
                    member.fullName || 'Thành viên',
                ])
            ),
        [members]
    );
    const owners = useMemo(
        () =>
            new Set(
                members
                    .filter((member) => member.isOwner)
                    .map((member) => member.userId)
            ),
        [members]
    );
    const avatars = useMemo(() => {
        const map = new Map<string, string>();
        members.forEach((member) => {
            if (member.userId && member.avatarUrl) {
                map.set(member.userId, member.avatarUrl);
            }
        });
        return map;
    }, [members]);
    const getSenderName = useCallback(
        (id: string) =>
            names.get(id) ||
            (id === user?.id ? user.fullName : 'Thành viên đã rời'),
        [names, user]
    );
    const getSenderAvatar = useCallback(
        (id: string) =>
            avatars.get(id) ?? (id === user?.id ? user.avatarUrl : undefined),
        [avatars, user]
    );
    const isOwnerUser = useCallback((id: string) => owners.has(id), [owners]);
    return (
        <ChatPanel
            compact
            chat={chat}
            currentUserId={user?.id}
            getSenderAvatar={getSenderAvatar}
            getSenderName={getSenderName}
            isOwnerUser={isOwnerUser}
            isServerOwner={isServerOwner}
            lockedReason={lockedReason}
            serverName={serverName}
            placeholder="Nhắn trong cuộc gọi…"
        />
    );
}
