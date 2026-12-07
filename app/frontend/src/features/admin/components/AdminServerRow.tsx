import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import {
    ADMIN_SERVER_STATUS_META,
    type AdminServerItem,
} from '@/features/admin/admin-servers.service';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminPersonCell } from '@/features/admin/components/AdminPersonCell';
import { ADMIN_TD_CLASS } from '@/features/admin/components/adminVariants';
import { formatAdminNumber } from '@/features/admin/admin.utils';
import { cn } from '@/lib/utils';

export function AdminServerRow({
    server,
    selected,
    onSelect,
}: {
    server: AdminServerItem;
    selected: boolean;
    onSelect: () => void;
}) {
    const status = ADMIN_SERVER_STATUS_META[server.status];
    return (
        <tr
            aria-selected={selected}
            tabIndex={0}
            onClick={onSelect}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect();
                }
            }}
            className={cn(
                'cursor-pointer border-b border-rule last:border-b-0 hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent',
                selected && 'bg-accent-soft'
            )}
        >
            <td className={ADMIN_TD_CLASS}>
                <div className="flex items-center gap-3">
                    {server.groupImageUrl ? (
                        <img
                            src={server.groupImageUrl}
                            alt=""
                            className="h-9 w-16 rounded-md object-cover"
                        />
                    ) : (
                        <PlaceholderPic
                            seed={server.id}
                            className="h-9 w-16 rounded-md"
                        />
                    )}
                    <span className="font-medium text-strong">
                        {server.name}
                    </span>
                </div>
            </td>
            <td className={ADMIN_TD_CLASS}>
                <AdminPersonCell
                    name={server.ownerName}
                    avatarUrl={server.ownerAvatarUrl}
                />
            </td>
            <td
                className={cn(
                    ADMIN_TD_CLASS,
                    'text-right tabular-nums text-default'
                )}
            >
                {formatAdminNumber(server.memberCount)}
            </td>
            <td className={ADMIN_TD_CLASS}>
                <AdminBadge tone={status.tone}>{status.label}</AdminBadge>
            </td>
        </tr>
    );
}
