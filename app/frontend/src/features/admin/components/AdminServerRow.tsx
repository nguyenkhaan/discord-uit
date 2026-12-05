import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminPersonCell } from '@/features/admin/components/AdminPersonCell';
import { ADMIN_TD_CLASS } from '@/features/admin/components/adminVariants';
import { SERVER_STATUS_META } from '@/features/admin/admin.meta';
import type { AdminServer } from '@/features/admin/admin.type';
import { formatAdminNumber } from '@/features/admin/admin.utils';
import { cn } from '@/lib/utils';

export function AdminServerRow({
    server,
    selected,
    onSelect,
}: {
    server: AdminServer;
    selected: boolean;
    onSelect: () => void;
}) {
    const status = SERVER_STATUS_META[server.status];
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
                    <PlaceholderPic
                        seed={server.id}
                        className="h-9 w-16 rounded-md"
                    />
                    <span className="font-medium text-strong">
                        {server.name}
                    </span>
                </div>
            </td>
            <td className={ADMIN_TD_CLASS}>
                <AdminPersonCell name={server.ownerName} />
            </td>
            <td
                className={cn(
                    ADMIN_TD_CLASS,
                    'text-right tabular-nums text-default'
                )}
            >
                {formatAdminNumber(server.memberCount)}
            </td>
            <td className={cn(ADMIN_TD_CLASS, 'text-label text-faint')}>—</td>
            <td className={ADMIN_TD_CLASS}>
                <AdminBadge tone={status.tone}>{status.label}</AdminBadge>
            </td>
        </tr>
    );
}
