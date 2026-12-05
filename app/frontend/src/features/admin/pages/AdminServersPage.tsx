import { useQueryClient } from '@tanstack/react-query';
import { Lock, LockOpen, ServerOff, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Notice } from '@/components/common/Notice';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import {
    adminServerKeys,
    useAdminServersQuery,
    useUpdateAdminServerStatusMutation,
} from '@/features/admin/admin-servers.hooks';
import {
    ADMIN_SERVER_STATUS_META,
    type AdminServerRealStatus,
    type AdminServerSort,
} from '@/features/admin/admin-servers.service';
import type { AdminSelectOption } from '@/features/admin/admin.type';
import { formatAdminDate, formatAdminNumber } from '@/features/admin/admin.utils';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminServerRow } from '@/features/admin/components/AdminServerRow';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { ADMIN_TH_CLASS } from '@/features/admin/components/adminVariants';
import { useAdminDeleteServerMutation } from '@/features/server/server-admin.hooks';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

type StatusFilter = 'ALL' | AdminServerRealStatus;

const STATUS_OPTIONS: AdminSelectOption<StatusFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'ACTIVE', label: 'Hoạt động' },
    { value: 'LOCKED', label: 'Đã khóa' },
    { value: 'CLOSED', label: 'Đã đóng' },
];

const SORT_OPTIONS: AdminSelectOption<AdminServerSort>[] = [
    { value: 'MOST_MEMBERS', label: 'Nhiều thành viên' },
    { value: 'NEWEST', label: 'Mới nhất' },
    { value: 'OLDEST', label: 'Cũ nhất' },
];

const PAGE_SIZE = 20;

export default function AdminServersPage() {
    const queryClient = useQueryClient();
    const statusReasonId = useId();
    const deleteReasonId = useId();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<StatusFilter>('ALL');
    const [sort, setSort] = useState<AdminServerSort>('MOST_MEMBERS');
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [statusDialog, setStatusDialog] = useState<AdminServerRealStatus | null>(
        null
    );
    const [statusReason, setStatusReason] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteReason, setDeleteReason] = useState('');

    const query = useAdminServersQuery({
        q: search.trim() || undefined,
        status: status === 'ALL' ? undefined : status,
        sort,
        page: page - 1,
        size: PAGE_SIZE,
    });
    const statusMutation = useUpdateAdminServerStatusMutation();
    const deletion = useAdminDeleteServerMutation();

    const servers = query.data?.items ?? [];
    const total = query.data?.totalElements ?? 0;
    const totalPages = Math.max(1, query.data?.totalPages ?? 1);
    const selected =
        servers.find((server) => server.id === selectedId) ??
        servers[0] ??
        null;
    const filtering = Boolean(search.trim()) || status !== 'ALL';

    function closeStatusDialog() {
        if (statusMutation.isPending) return;
        setStatusDialog(null);
        setStatusReason('');
    }

    function confirmStatusChange() {
        if (!selected || !statusDialog || !statusReason.trim()) return;
        statusMutation.mutate(
            {
                serverId: selected.id,
                request: {
                    status: statusDialog,
                    reason: statusReason.trim(),
                },
            },
            {
                onSuccess: () => {
                    showToast(
                        statusDialog === 'LOCKED'
                            ? `Đã khóa server ${selected.name}.`
                            : `Đã mở khóa server ${selected.name}.`
                    );
                    closeStatusDialog();
                },
                onError: (error) => {
                    showToast(
                        getApiErrorMessage(
                            error,
                            { 404: 'Server không còn tồn tại.' },
                            'Không thể cập nhật trạng thái server.'
                        )
                    );
                },
            }
        );
    }

    function closeDelete() {
        if (deletion.isPending) return;
        setDeleting(false);
        setDeleteReason('');
        deletion.reset();
    }

    function deleteServer() {
        if (!selected || !deleteReason.trim() || deletion.isPending) return;
        deletion.mutate(
            { serverId: selected.id, reason: deleteReason.trim() },
            {
                onSuccess: () => {
                    void queryClient.invalidateQueries({
                        queryKey: adminServerKeys.all,
                    });
                    setSelectedId(null);
                    setDeleting(false);
                    setDeleteReason('');
                    showToast(`Đã xóa server ${selected.name}.`);
                },
            }
        );
    }

    const nextToggleStatus: AdminServerRealStatus =
        selected?.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';

    return (
        <>
            <AdminPageHeader
                title="Server"
                description="Quản lý thông tin và trạng thái các server trên UIT Connect."
            />
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
                <section
                    aria-label="Danh sách server"
                    className="min-w-0 flex-1"
                >
                    <AdminTableToolbar
                        searchLabel="Tìm server"
                        searchPlaceholder="Tìm server, chủ server, mô tả…"
                        searchValue={search}
                        onSearchChange={(value) => {
                            setSearch(value);
                            setPage(1);
                        }}
                        filters={
                            <>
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
                                    label="Sắp xếp"
                                    value={sort}
                                    options={SORT_OPTIONS}
                                    onChange={(value) => {
                                        setSort(value);
                                        setPage(1);
                                    }}
                                />
                            </>
                        }
                        action={
                            <span className="text-label text-faint tabular-nums">
                                {total} server
                            </span>
                        }
                    />
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse">
                            <thead>
                                <tr>
                                    <th className={ADMIN_TH_CLASS}>Server</th>
                                    <th className={ADMIN_TH_CLASS}>
                                        Chủ server
                                    </th>
                                    <th
                                        className={`${ADMIN_TH_CLASS} text-right`}
                                    >
                                        Thành viên
                                    </th>
                                    <th className={ADMIN_TH_CLASS}>
                                        Trạng thái
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {query.isPending ? (
                                    <tr>
                                        <td colSpan={4} className="py-4">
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
                                            colSpan={4}
                                            className="py-8 text-center text-label text-neg"
                                        >
                                            Không tải được danh sách server.{' '}
                                            <button
                                                type="button"
                                                className="underline"
                                                onClick={() =>
                                                    void query.refetch()
                                                }
                                            >
                                                Thử lại
                                            </button>
                                        </td>
                                    </tr>
                                ) : servers.length === 0 ? (
                                    <AdminEmptyRow
                                        colSpan={4}
                                        isFiltering={filtering}
                                        emptyIcon={ServerOff}
                                        emptyTitle="Chưa có server nào"
                                    />
                                ) : (
                                    servers.map((server) => (
                                        <AdminServerRow
                                            key={server.id}
                                            server={server}
                                            selected={
                                                selected?.id === server.id
                                            }
                                            onSelect={() =>
                                                setSelectedId(server.id)
                                            }
                                        />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {total > PAGE_SIZE && (
                        <AdminPagination
                            page={page}
                            totalPages={totalPages}
                            start={(page - 1) * PAGE_SIZE}
                            end={Math.min(page * PAGE_SIZE, total)}
                            totalItems={total}
                            itemLabel="server"
                            onPageChange={setPage}
                        />
                    )}
                </section>
                {selected && (
                    <aside
                        aria-label="Chi tiết server"
                        className="w-full shrink-0 overflow-hidden rounded-xl border border-card bg-surface xl:w-[340px]"
                    >
                        {selected.groupImageUrl ? (
                            <img
                                src={selected.groupImageUrl}
                                alt=""
                                className="h-[130px] w-full object-cover"
                            />
                        ) : (
                            <PlaceholderPic
                                seed={selected.id}
                                className="h-[130px] w-full"
                            />
                        )}
                        <div className="space-y-4 p-5">
                            <div className="flex items-start justify-between gap-2">
                                <h2 className="text-base font-bold text-strong">
                                    {selected.name}
                                </h2>
                                <AdminBadge
                                    tone={
                                        ADMIN_SERVER_STATUS_META[
                                            selected.status
                                        ].tone
                                    }
                                >
                                    {
                                        ADMIN_SERVER_STATUS_META[
                                            selected.status
                                        ].label
                                    }
                                </AdminBadge>
                            </div>
                            <p className="text-label text-muted">
                                {selected.description?.trim() ||
                                    'Server chưa có mô tả.'}
                            </p>
                            <dl className="space-y-2 border-t border-rule pt-3 text-label">
                                <div className="flex justify-between gap-2">
                                    <dt className="text-faint">Chủ server</dt>
                                    <dd className="font-semibold text-strong">
                                        {selected.ownerName}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-faint">Thành viên</dt>
                                    <dd className="font-semibold text-strong tabular-nums">
                                        {formatAdminNumber(
                                            selected.memberCount
                                        )}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-faint">Ngày tạo</dt>
                                    <dd className="font-semibold text-strong tabular-nums">
                                        {formatAdminDate(selected.createdAt)}
                                    </dd>
                                </div>
                            </dl>
                            <div className="flex flex-col gap-2 border-t border-rule pt-3">
                                <Button
                                    variant="secondary"
                                    fullWidth
                                    onClick={() =>
                                        setStatusDialog(nextToggleStatus)
                                    }
                                >
                                    {nextToggleStatus === 'LOCKED' ? (
                                        <>
                                            <Lock
                                                aria-hidden="true"
                                                size={15}
                                                strokeWidth={1.6}
                                            />
                                            Khóa server
                                        </>
                                    ) : (
                                        <>
                                            <LockOpen
                                                aria-hidden="true"
                                                size={15}
                                                strokeWidth={1.6}
                                            />
                                            Mở khóa server
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="danger"
                                    fullWidth
                                    onClick={() => setDeleting(true)}
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        size={15}
                                        strokeWidth={1.6}
                                    />
                                    Xóa server
                                </Button>
                            </div>
                        </div>
                    </aside>
                )}
            </div>
            <Modal
                isOpen={Boolean(statusDialog && selected)}
                onClose={closeStatusDialog}
                title={
                    statusDialog === 'LOCKED'
                        ? 'Khóa server'
                        : 'Mở khóa server'
                }
                description={selected?.name}
                footer={
                    <>
                        <Button
                            variant="ghost"
                            onClick={closeStatusDialog}
                            disabled={statusMutation.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant={
                                statusDialog === 'LOCKED' ? 'danger' : 'primary'
                            }
                            onClick={confirmStatusChange}
                            disabled={
                                !statusReason.trim() || statusMutation.isPending
                            }
                        >
                            {statusDialog === 'LOCKED'
                                ? 'Xác nhận khóa'
                                : 'Xác nhận mở khóa'}
                        </Button>
                    </>
                }
            >
                <div>
                    <label
                        htmlFor={statusReasonId}
                        className="mb-1.5 block text-label font-semibold text-strong"
                    >
                        Lý do (lưu nhật ký kiểm toán)
                    </label>
                    <textarea
                        id={statusReasonId}
                        value={statusReason}
                        onChange={(event) =>
                            setStatusReason(event.target.value)
                        }
                        rows={3}
                        maxLength={500}
                        placeholder="Nhập lý do thay đổi trạng thái server…"
                        className="w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
                    />
                </div>
            </Modal>
            <Modal
                isOpen={deleting && Boolean(selected)}
                onClose={closeDelete}
                title="Xóa server"
                description={`Xóa vĩnh viễn server "${selected?.name ?? ''}". Hành động này không thể hoàn tác.`}
                footer={
                    <>
                        <Button
                            variant="ghost"
                            onClick={closeDelete}
                            disabled={deletion.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="danger"
                            onClick={deleteServer}
                            disabled={
                                !deleteReason.trim() || deletion.isPending
                            }
                        >
                            {deletion.isPending ? 'Đang xóa…' : 'Xóa server'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div>
                        <label
                            htmlFor={deleteReasonId}
                            className="mb-1.5 block text-label font-semibold text-strong"
                        >
                            Lý do xóa server
                        </label>
                        <textarea
                            id={deleteReasonId}
                            value={deleteReason}
                            onChange={(event) =>
                                setDeleteReason(event.target.value)
                            }
                            rows={3}
                            maxLength={500}
                            placeholder="Nhập lý do xóa server…"
                            className="w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
                        />
                    </div>
                    {deletion.isError && (
                        <Notice tone="neg">
                            {getApiErrorMessage(
                                deletion.error,
                                { 404: 'Server không còn tồn tại.' },
                                'Không thể xóa server.'
                            )}
                        </Notice>
                    )}
                </div>
            </Modal>
        </>
    );
}
