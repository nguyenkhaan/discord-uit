import {
    Lock,
    LockOpen,
    Megaphone,
    ShieldAlert,
    ShieldCheck,
    UserRound,
    UserX,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Checkbox } from '@/components/common/Checkbox';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { mockUsers } from '@/features/admin/admin.mock';
import { useRowSelection } from '@/features/admin/admin.hooks';
import { USER_ROLE_META, USER_STATUS_META } from '@/features/admin/admin.meta';
import type {
    AdminSelectOption,
    AdminUser,
    AdminUserRole,
    AdminUserStatus,
} from '@/features/admin/admin.type';
import {
    formatAdminDate,
    paginate,
    toTimestamp,
} from '@/features/admin/admin.utils';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminPersonCell } from '@/features/admin/components/AdminPersonCell';
import {
    AdminRowMenu,
    type AdminRowMenuItem,
} from '@/features/admin/components/AdminRowMenu';
import { AdminSelectAllCheckbox } from '@/features/admin/components/AdminSelectAllCheckbox';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import {
    ADMIN_TD_CLASS,
    ADMIN_TH_CLASS,
} from '@/features/admin/components/adminVariants';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

type RoleFilter = 'ALL' | AdminUserRole;
type StatusFilter = 'ALL' | AdminUserStatus;
const ROLE_OPTIONS: AdminSelectOption<RoleFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    ...Object.entries(USER_ROLE_META).map(([value, meta]) => ({
        value: value as AdminUserRole,
        label: meta.label,
    })),
];
const STATUS_OPTIONS: AdminSelectOption<StatusFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    ...Object.entries(USER_STATUS_META).map(([value, meta]) => ({
        value: value as AdminUserStatus,
        label: meta.label,
    })),
];
const PAGE_SIZE = 8;

export default function AdminAccountsPage() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const search = params.get('q') ?? '';
    const [users, setUsers] = useState<AdminUser[]>(mockUsers);
    const [role, setRole] = useState<RoleFilter>('ALL');
    const [status, setStatus] = useState<StatusFilter>('ALL');
    const filterKey = `${search}\n${role}\n${status}`;
    const [pageState, setPageState] = useState({ key: '', page: 1 });
    const page = pageState.key === filterKey ? pageState.page : 1;
    const setPage = (next: number) =>
        setPageState({ key: filterKey, page: next });
    const [toBan, setToBan] = useState<AdminUser | null>(null);
    const filtered = useMemo(() => {
        const q = search.trim().toLocaleLowerCase('vi');
        return users
            .filter(
                (user) =>
                    (!q ||
                        [user.fullName, user.studentCode, user.email].some(
                            (v) => v.toLocaleLowerCase('vi').includes(q)
                        )) &&
                    (role === 'ALL' || user.role === role) &&
                    (status === 'ALL' || user.status === status)
            )
            .sort((a, b) => toTimestamp(b.joinedAt) - toTimestamp(a.joinedAt));
    }, [users, search, role, status]);
    const slice = paginate(filtered, page, PAGE_SIZE);
    const selected = useRowSelection(
        slice.items.map((item) => item.id),
        filterKey
    );
    const filtering =
        Boolean(search.trim()) || role !== 'ALL' || status !== 'ALL';
    function updateStatus(user: AdminUser, next: AdminUserStatus) {
        setUsers((previous) =>
            previous.map((item) =>
                item.id === user.id ? { ...item, status: next } : item
            )
        );
        showToast('Đã cập nhật trạng thái trong dữ liệu minh họa.');
    }
    function menu(user: AdminUser): AdminRowMenuItem[] {
        const items: AdminRowMenuItem[] = [
            {
                key: 'profile',
                label: 'Xem hồ sơ',
                icon: UserRound,
                onSelect: () => showToast('Hồ sơ tài khoản chưa được hỗ trợ.'),
            },
            {
                key: 'notify',
                label: 'Gửi thông báo',
                icon: Megaphone,
                onSelect: () => navigate('/admin/notifications'),
            },
        ];
        if (user.status === 'ACTIVE')
            items.push({
                key: 'warn',
                label: 'Cảnh cáo',
                icon: ShieldAlert,
                tone: 'warning',
                onSelect: () => updateStatus(user, 'WARNED'),
            });
        if (user.status === 'WARNED')
            items.push({
                key: 'unwarn',
                label: 'Gỡ cảnh cáo',
                icon: ShieldCheck,
                tone: 'success',
                onSelect: () => updateStatus(user, 'ACTIVE'),
            });
        items.push(
            user.status === 'BANNED'
                ? {
                      key: 'unban',
                      label: 'Mở khóa tài khoản',
                      icon: LockOpen,
                      tone: 'success',
                      onSelect: () => updateStatus(user, 'ACTIVE'),
                  }
                : {
                      key: 'ban',
                      label: 'Khóa tài khoản',
                      icon: Lock,
                      tone: 'danger',
                      onSelect: () => setToBan(user),
                  }
        );
        return items;
    }
    return (
        <>
            <AdminPageHeader
                title="Tài khoản"
                description="Quản lý thông tin, trạng thái và quyền hạn của người dùng."
            />
            <section aria-label="Danh sách tài khoản">
                <AdminTableToolbar
                    searchLabel="Tìm tài khoản"
                    searchPlaceholder="Tìm theo tên, MSSV, email…"
                    searchValue={search}
                    onSearchChange={(value) => {
                        const next = new URLSearchParams(params);
                        if (value) next.set('q', value);
                        else next.delete('q');
                        setParams(next, { replace: true });
                        setPage(1);
                    }}
                    filters={
                        <>
                            <AdminFilterSelect
                                label="Vai trò"
                                value={role}
                                options={ROLE_OPTIONS}
                                onChange={(value) => {
                                    setRole(value);
                                    setPage(1);
                                }}
                            />
                            <AdminFilterSelect
                                label="Trạng thái"
                                value={status}
                                options={STATUS_OPTIONS}
                                onChange={(value) => {
                                    setStatus(value);
                                    setPage(1);
                                }}
                            />
                            <AdminFilterSelect
                                label="Loại"
                                value="ALL"
                                options={[{ value: 'ALL', label: 'Tất cả' }]}
                                onChange={() => {}}
                            />
                        </>
                    }
                    action={
                        <span className="text-label text-faint">
                            {filtered.length} người dùng
                        </span>
                    }
                />
                {selected.selectedIds.size > 0 && (
                    <div className="mb-3 flex flex-wrap items-center gap-3 rounded-md bg-accent-soft px-3 py-2 text-label">
                        <span className="font-semibold text-strong">
                            Đã chọn {selected.selectedIds.size}
                        </span>
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled
                            title="Chưa hỗ trợ gửi theo danh sách đã chọn"
                        >
                            Gửi thông báo
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled
                            title="Chưa hỗ trợ thao tác hàng loạt"
                        >
                            Cảnh cáo
                        </Button>
                        <Button
                            size="sm"
                            variant="danger"
                            disabled
                            title="Chưa hỗ trợ thao tác hàng loạt"
                        >
                            Khóa tài khoản
                        </Button>
                        <button
                            type="button"
                            className="ml-auto text-caption text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                            onClick={selected.clear}
                        >
                            Bỏ chọn
                        </button>
                    </div>
                )}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[960px] border-collapse">
                        <thead>
                            <tr className="border-b border-line">
                                <th scope="col" className={ADMIN_TH_CLASS}>
                                    <AdminSelectAllCheckbox
                                        checked={selected.isAllPageSelected}
                                        indeterminate={
                                            selected.isSomePageSelected
                                        }
                                        onChange={selected.togglePage}
                                    />
                                </th>
                                {[
                                    'Họ tên',
                                    'MSSV',
                                    'Loại',
                                    'Vai trò',
                                    'Trạng thái',
                                    'Bài / tài liệu',
                                    'Ngày tham gia',
                                ].map((label) => (
                                    <th
                                        key={label}
                                        scope="col"
                                        className={ADMIN_TH_CLASS}
                                    >
                                        {label}
                                    </th>
                                ))}
                                <th scope="col" className={ADMIN_TH_CLASS}>
                                    <span className="sr-only">Thao tác</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {slice.items.length === 0 ? (
                                <AdminEmptyRow
                                    colSpan={9}
                                    emptyIcon={UserX}
                                    emptyTitle="Chưa có người dùng nào"
                                    isFiltering={filtering}
                                />
                            ) : (
                                slice.items.map((user) => {
                                    const active = selected.selectedIds.has(
                                        user.id
                                    );
                                    return (
                                        <tr
                                            key={user.id}
                                            aria-selected={active}
                                            className={cn(
                                                'border-b border-rule last:border-b-0 hover:bg-hovered',
                                                active && 'bg-accent-soft'
                                            )}
                                        >
                                            <td className={ADMIN_TD_CLASS}>
                                                <Checkbox
                                                    label={`Chọn ${user.fullName}`}
                                                    checked={active}
                                                    onCheckedChange={() =>
                                                        selected.toggle(user.id)
                                                    }
                                                />
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminPersonCell
                                                    name={user.fullName}
                                                    subtitle={user.email}
                                                />
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'font-mono text-caption text-muted'
                                                )}
                                            >
                                                {user.studentCode || '—'}
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'text-label text-muted'
                                                )}
                                            >
                                                —
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminBadge
                                                    tone={
                                                        USER_ROLE_META[
                                                            user.role
                                                        ].tone
                                                    }
                                                >
                                                    {
                                                        USER_ROLE_META[
                                                            user.role
                                                        ].label
                                                    }
                                                </AdminBadge>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminBadge
                                                    tone={
                                                        USER_STATUS_META[
                                                            user.status
                                                        ].tone
                                                    }
                                                >
                                                    {
                                                        USER_STATUS_META[
                                                            user.status
                                                        ].label
                                                    }
                                                </AdminBadge>
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'text-right text-label text-faint'
                                                )}
                                            >
                                                —
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'text-label text-muted'
                                                )}
                                            >
                                                <time dateTime={user.joinedAt}>
                                                    {formatAdminDate(
                                                        user.joinedAt
                                                    )}
                                                </time>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminRowMenu
                                                    label={`Thao tác với ${user.fullName}`}
                                                    items={menu(user)}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                <AdminPagination
                    compact
                    end={slice.end}
                    itemLabel="người dùng"
                    onPageChange={setPage}
                    page={slice.page}
                    start={slice.start}
                    totalItems={filtered.length}
                    totalPages={slice.totalPages}
                />
            </section>
            <ConfirmDialog
                title="Khóa tài khoản người dùng?"
                description={
                    toBan
                        ? `Chỉ thay đổi dữ liệu minh họa của ${toBan.fullName}.`
                        : ''
                }
                confirmLabel="Khóa tài khoản"
                isOpen={toBan !== null}
                onClose={() => setToBan(null)}
                onConfirm={() => {
                    if (toBan) updateStatus(toBan, 'BANNED');
                    setToBan(null);
                }}
                tone="danger"
            />
        </>
    );
}
