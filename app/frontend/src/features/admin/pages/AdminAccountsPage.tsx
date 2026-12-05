import { Lock, LockOpen, Megaphone, UserX } from 'lucide-react';
import { useId, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Skeleton } from '@/components/common/Skeleton';
import { useAuth } from '@/context/useAuth';
import {
    useAdminAccountsQuery,
    useUpdateAdminAccountStatusMutation,
} from '@/features/admin/admin-accounts.hooks';
import type {
    AdminAccountItem,
    AdminAccountStatus,
    AdminAccountType,
    AdminSystemRole,
} from '@/features/admin/admin-accounts.service';
import type { AdminSelectOption } from '@/features/admin/admin.type';
import { formatAdminDate } from '@/features/admin/admin.utils';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminPersonCell } from '@/features/admin/components/AdminPersonCell';
import {
    AdminRowMenu,
    type AdminRowMenuItem,
} from '@/features/admin/components/AdminRowMenu';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import {
    ADMIN_TD_CLASS,
    ADMIN_TH_CLASS,
} from '@/features/admin/components/adminVariants';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

type RoleFilter = 'ALL' | AdminSystemRole;
type TypeFilter = 'ALL' | AdminAccountType;
type StatusFilter = 'ALL' | AdminAccountStatus;

const ROLE_OPTIONS: AdminSelectOption<RoleFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'USER', label: 'Người dùng' },
    { value: 'ADMIN', label: 'Quản trị viên' },
];

const TYPE_OPTIONS: AdminSelectOption<TypeFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'UIT', label: 'Sinh viên UIT' },
    { value: 'PERSONAL', label: 'Cá nhân' },
];

const STATUS_OPTIONS: AdminSelectOption<StatusFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'ACTIVE', label: 'Hoạt động' },
    { value: 'UNVERIFIED', label: 'Chưa xác thực' },
    { value: 'BANNED', label: 'Bị khóa' },
];

const ROLE_LABELS: Record<AdminSystemRole, string> = {
    USER: 'Người dùng',
    ADMIN: 'Quản trị viên',
};

const TYPE_LABELS: Record<AdminAccountType, string> = {
    UIT: 'Sinh viên UIT',
    PERSONAL: 'Cá nhân',
};

const STATUS_META: Record<
    AdminAccountStatus,
    { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
    ACTIVE: { label: 'Hoạt động', tone: 'success' },
    UNVERIFIED: { label: 'Chưa xác thực', tone: 'warning' },
    BANNED: { label: 'Bị khóa', tone: 'danger' },
};

const PAGE_SIZE = 10;

function parsePageParam(raw: string | null): number {
    const parsed = Number.parseInt(raw ?? '1', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default function AdminAccountsPage() {
    const { user: currentUser } = useAuth();
    const navigate = useNavigate();
    const reasonId = useId();
    const [params, setParams] = useSearchParams();
    const search = params.get('q') ?? '';
    const page = parsePageParam(params.get('page'));
    const [role, setRole] = useState<RoleFilter>('ALL');
    const [accountType, setAccountType] = useState<TypeFilter>('ALL');
    const [status, setStatus] = useState<StatusFilter>('ALL');
    const [pendingAction, setPendingAction] = useState<{
        account: AdminAccountItem;
        nextStatus: 'ACTIVE' | 'BANNED';
    } | null>(null);
    const [reason, setReason] = useState('');

    function setPage(nextPage: number) {
        const clamped = Math.max(1, nextPage);
        const next = new URLSearchParams(params);
        if (clamped <= 1) next.delete('page');
        else next.set('page', String(clamped));
        setParams(next, { replace: true });
    }

    const query = useAdminAccountsQuery({
        q: search.trim() || undefined,
        role: role === 'ALL' ? undefined : role,
        accountType: accountType === 'ALL' ? undefined : accountType,
        status: status === 'ALL' ? undefined : status,
        page: page - 1,
        size: PAGE_SIZE,
    });
    const statusMutation = useUpdateAdminAccountStatusMutation();

    const accounts = query.data?.items ?? [];
    const total = query.data?.totalElements ?? 0;
    const totalPages = Math.max(1, query.data?.totalPages ?? 1);
    const filtering =
        Boolean(search.trim()) ||
        role !== 'ALL' ||
        accountType !== 'ALL' ||
        status !== 'ALL';

    function closeDialog() {
        if (statusMutation.isPending) return;
        setPendingAction(null);
        setReason('');
    }

    function confirmStatusChange() {
        if (!pendingAction || !reason.trim()) return;
        statusMutation.mutate(
            {
                userId: pendingAction.account.id,
                request: {
                    status: pendingAction.nextStatus,
                    reason: reason.trim(),
                },
            },
            {
                onSuccess: () => {
                    showToast(
                        pendingAction.nextStatus === 'BANNED'
                            ? `Đã khóa tài khoản ${pendingAction.account.fullName}.`
                            : `Đã mở khóa tài khoản ${pendingAction.account.fullName}.`
                    );
                    closeDialog();
                },
                onError: (error) => {
                    showToast(
                        getApiErrorMessage(
                            error,
                            {
                                400: 'Không thể tự khóa tài khoản của chính mình.',
                                404: 'Tài khoản không còn tồn tại.',
                                409: 'Không thể khóa quản trị viên hoạt động cuối cùng.',
                            },
                            'Không thể cập nhật trạng thái tài khoản.'
                        )
                    );
                },
            }
        );
    }

    function menu(account: AdminAccountItem): AdminRowMenuItem[] {
        const isSelf = currentUser?.id === account.id;
        const items: AdminRowMenuItem[] = [
            {
                key: 'notify',
                label: 'Gửi thông báo',
                icon: Megaphone,
                onSelect: () => {
                    const queryParams = new URLSearchParams({
                        recipientId: account.id,
                        recipientName: account.fullName,
                        recipientEmail: account.email,
                    });
                    navigate(`/admin/notifications?${queryParams.toString()}`);
                },
            },
        ];
        if (account.accountStatus === 'BANNED') {
            items.push({
                key: 'unban',
                label: 'Mở khóa tài khoản',
                icon: LockOpen,
                tone: 'success',
                onSelect: () =>
                    setPendingAction({ account, nextStatus: 'ACTIVE' }),
            });
        } else if (!isSelf) {
            items.push({
                key: 'ban',
                label: 'Khóa tài khoản',
                icon: Lock,
                tone: 'danger',
                onSelect: () =>
                    setPendingAction({ account, nextStatus: 'BANNED' }),
            });
        }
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
                    searchPlaceholder="Tìm theo tên, email…"
                    searchValue={search}
                    onSearchChange={(value) => {
                        const next = new URLSearchParams(params);
                        if (value) next.set('q', value);
                        else next.delete('q');
                        next.delete('page');
                        setParams(next, { replace: true });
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
                                label="Loại"
                                value={accountType}
                                options={TYPE_OPTIONS}
                                onChange={(value) => {
                                    setAccountType(value);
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
                        </>
                    }
                    action={
                        <span className="text-label text-faint tabular-nums">
                            {total} người dùng
                        </span>
                    }
                />
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[840px] border-collapse">
                        <thead>
                            <tr>
                                <th className={ADMIN_TH_CLASS}>Họ tên</th>
                                <th className={ADMIN_TH_CLASS}>Loại</th>
                                <th className={ADMIN_TH_CLASS}>Vai trò</th>
                                <th className={ADMIN_TH_CLASS}>Trạng thái</th>
                                <th className={ADMIN_TH_CLASS}>
                                    Bài / tài liệu
                                </th>
                                <th className={ADMIN_TH_CLASS}>
                                    Ngày tham gia
                                </th>
                                <th className={cn(ADMIN_TH_CLASS, 'w-12')}>
                                    <span className="sr-only">Thao tác</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody
                            className={cn(
                                query.isPlaceholderData && 'opacity-60'
                            )}
                        >
                            {query.isPending ? (
                                <tr>
                                    <td colSpan={7} className="py-4">
                                        <div className="space-y-2">
                                            {[0, 1, 2].map((key) => (
                                                <Skeleton
                                                    key={key}
                                                    className="h-12"
                                                />
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            ) : query.isError ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="py-8 text-center text-label text-neg"
                                    >
                                        Không tải được danh sách tài khoản.{' '}
                                        <button
                                            type="button"
                                            className="underline"
                                            onClick={() => void query.refetch()}
                                        >
                                            Thử lại
                                        </button>
                                    </td>
                                </tr>
                            ) : accounts.length === 0 ? (
                                <AdminEmptyRow
                                    colSpan={7}
                                    isFiltering={filtering}
                                    emptyIcon={UserX}
                                    emptyTitle="Chưa có tài khoản nào"
                                />
                            ) : (
                                accounts.map((account) => {
                                    const statusMeta =
                                        STATUS_META[account.accountStatus];
                                    return (
                                        <tr
                                            key={account.id}
                                            className="border-b border-rule transition-colors hover:bg-hovered"
                                        >
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminPersonCell
                                                    name={account.fullName}
                                                    subtitle={account.email}
                                                    avatarUrl={
                                                        account.avatarUrl ??
                                                        undefined
                                                    }
                                                />
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <span className="text-label text-default">
                                                    {
                                                        TYPE_LABELS[
                                                            account.accountType
                                                        ]
                                                    }
                                                </span>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminBadge
                                                    tone={
                                                        account.systemRole ===
                                                        'ADMIN'
                                                            ? 'violet'
                                                            : 'neutral'
                                                    }
                                                >
                                                    {
                                                        ROLE_LABELS[
                                                            account.systemRole
                                                        ]
                                                    }
                                                </AdminBadge>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminBadge
                                                    tone={statusMeta.tone}
                                                >
                                                    {statusMeta.label}
                                                </AdminBadge>
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'tabular-nums'
                                                )}
                                            >
                                                {account.postCount} /{' '}
                                                {account.documentCount}
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'text-muted tabular-nums'
                                                )}
                                            >
                                                {formatAdminDate(
                                                    account.createdAt
                                                )}
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminRowMenu
                                                    label={`Thao tác với ${account.fullName}`}
                                                    items={menu(account)}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                {total > 0 && (
                    <AdminPagination
                        page={page}
                        totalPages={totalPages}
                        start={(page - 1) * PAGE_SIZE}
                        end={Math.min(page * PAGE_SIZE, total)}
                        totalItems={total}
                        itemLabel="người dùng"
                        onPageChange={setPage}
                    />
                )}
            </section>
            <Modal
                isOpen={Boolean(pendingAction)}
                onClose={closeDialog}
                title={
                    pendingAction?.nextStatus === 'BANNED'
                        ? 'Khóa tài khoản'
                        : 'Mở khóa tài khoản'
                }
                description={
                    pendingAction
                        ? `${pendingAction.account.fullName} (${pendingAction.account.email})`
                        : undefined
                }
                footer={
                    <>
                        <Button
                            variant="ghost"
                            onClick={closeDialog}
                            disabled={statusMutation.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant={
                                pendingAction?.nextStatus === 'BANNED'
                                    ? 'danger'
                                    : 'primary'
                            }
                            onClick={confirmStatusChange}
                            disabled={
                                !reason.trim() || statusMutation.isPending
                            }
                        >
                            {pendingAction?.nextStatus === 'BANNED'
                                ? 'Xác nhận khóa'
                                : 'Xác nhận mở khóa'}
                        </Button>
                    </>
                }
            >
                <div>
                    <label
                        htmlFor={reasonId}
                        className="mb-1.5 block text-label font-semibold text-strong"
                    >
                        Lý do (lưu nhật ký kiểm toán)
                    </label>
                    <textarea
                        id={reasonId}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        rows={3}
                        maxLength={500}
                        placeholder="Nhập lý do xử lý tài khoản…"
                        className="w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
                    />
                </div>
            </Modal>
        </>
    );
}
