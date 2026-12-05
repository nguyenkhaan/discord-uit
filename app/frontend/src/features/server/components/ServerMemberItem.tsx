import { Crown, UserMinus } from 'lucide-react';

import { DropdownMenu } from '@/components/common/DropdownMenu';
import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { ServerMemberResponse } from '@/features/server/server.type';

interface ServerMemberItemProps {
    member: ServerMemberResponse;
    isCurrentUser: boolean;
    /** Hiện menu quản lý thành viên */
    canManage: boolean;
    onPromote: (member: ServerMemberResponse) => void;
    onKick: (member: ServerMemberResponse) => void;
}

export function ServerMemberItem({
    member,
    isCurrentUser,
    canManage,
    onPromote,
    onKick,
}: ServerMemberItemProps) {
    const name = member.fullName || 'Chưa đặt tên';
    const showMenu = canManage && !isCurrentUser && !member.isOwner;

    return (
        <li className="-mx-1.5 flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-hovered">
            <UserAvatar
                name={name}
                src={member.avatarUrl}
                online={Boolean(member.online)}
                size={32}
            />
            <p className="min-w-0 flex-1 truncate text-caption font-medium text-strong">
                {name}
                {isCurrentUser && (
                    <span className="font-normal text-faint"> (Bạn)</span>
                )}
            </p>
            {member.isOwner && <Pill tone="accent">Chủ server</Pill>}
            {showMenu && (
                <DropdownMenu
                    items={[
                        {
                            key: 'promote',
                            label: 'Nâng làm chủ server',
                            icon: Crown,
                            onSelect: () => onPromote(member),
                        },
                        {
                            key: 'kick',
                            label: 'Mời ra khỏi server',
                            icon: UserMinus,
                            tone: 'danger',
                            onSelect: () => onKick(member),
                        },
                    ]}
                    label={`Quản lý thành viên ${name}`}
                />
            )}
        </li>
    );
}
