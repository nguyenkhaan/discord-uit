import { LogOut, Settings2, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
    DropdownMenu,
    type DropdownMenuItem,
} from '@/components/common/DropdownMenu';
import { ServerInviteModal } from '@/features/server/components/ServerInviteModal';
import { ServerStatusDialog } from '@/features/server/components/ServerStatusDialog';
import { useLeaveServerMutation } from '@/features/server/server-member.hooks';
import type { ServerResponse } from '@/features/server/server.type';
import { getApiErrorMessage } from '@/lib/api-error';

/** Lỗi rời server theo mã HTTP */
const LEAVE_ERROR_MESSAGES: Partial<Record<number, string>> = {
    409: 'Bạn là thành viên duy nhất nên không thể rời server.',
    404: 'Bạn không còn là thành viên của server này.',
};

/** Nút cài đặt server (⚙ trong thẻ server, U10): link mời, trạng thái, rời server. */
export function ServerManageMenu({ server }: { server: ServerResponse }) {
    const navigate = useNavigate();
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isLeaveOpen, setIsLeaveOpen] = useState(false);
    const leaveMutation = useLeaveServerMutation();
    const isOwner = server.myRole === 'OWNER';

    const items: DropdownMenuItem[] = [
        ...(isOwner
            ? [
                  {
                      key: 'invites',
                      label: 'Quản lý link mời',
                      icon: UserPlus,
                      onSelect: () => setIsInviteOpen(true),
                  },
                  {
                      key: 'status',
                      label: 'Đổi trạng thái server',
                      icon: ShieldCheck,
                      onSelect: () => setIsStatusOpen(true),
                  },
              ]
            : []),
        {
            key: 'leave',
            label: 'Rời server',
            icon: LogOut,
            tone: 'danger',
            onSelect: () => setIsLeaveOpen(true),
        },
    ];

    // Rời xong thì về danh sách server
    function handleLeave() {
        if (!server.id) return;
        leaveMutation.mutate(server.id, {
            onSuccess: () => navigate('/servers', { replace: true }),
        });
    }

    function closeLeaveDialog() {
        setIsLeaveOpen(false);
        leaveMutation.reset();
    }

    return (
        <>
            <DropdownMenu
                label="Cài đặt server"
                items={items}
                triggerIcon={Settings2}
                triggerVariant="secondary"
            />
            <ServerInviteModal
                onClose={() => setIsInviteOpen(false)}
                server={isInviteOpen ? server : null}
            />
            {isStatusOpen && (
                <ServerStatusDialog
                    onClose={() => setIsStatusOpen(false)}
                    server={server}
                />
            )}
            <ConfirmDialog
                confirmLabel="Rời server"
                description={
                    <>
                        {isOwner
                            ? 'Quyền chủ server sẽ được chuyển cho một thành viên khác. '
                            : ''}
                        Bạn sẽ không xem được tin nhắn của server này nữa, trừ
                        khi được mời lại.
                        {leaveMutation.isError && (
                            <span className="mt-2 block text-neg" role="alert">
                                {getApiErrorMessage(
                                    leaveMutation.error,
                                    LEAVE_ERROR_MESSAGES,
                                    'Không rời được server. Vui lòng thử lại.'
                                )}
                            </span>
                        )}
                    </>
                }
                isOpen={isLeaveOpen}
                isPending={leaveMutation.isPending}
                onClose={closeLeaveDialog}
                onConfirm={handleLeave}
                title={`Rời ${server.name ?? 'server'}?`}
                tone="danger"
            />
        </>
    );
}
