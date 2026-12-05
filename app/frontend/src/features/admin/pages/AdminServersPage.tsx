import { Lock, ServerOff, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Notice } from '@/components/common/Notice';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { mockServers } from '@/features/admin/admin.mock';
import {
    SERVER_CATEGORY_META,
    SERVER_STATUS_META,
} from '@/features/admin/admin.meta';
import type {
    AdminSelectOption,
    AdminServer,
    AdminServerStatus,
} from '@/features/admin/admin.type';
import {
    formatAdminDate,
    paginate,
    toTimestamp,
} from '@/features/admin/admin.utils';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminServerRow } from '@/features/admin/components/AdminServerRow';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { ADMIN_TH_CLASS } from '@/features/admin/components/adminVariants';
import { useAdminDeleteServerMutation } from '@/features/server/server-admin.hooks';
import { getApiErrorMessage } from '@/lib/api-error';

type StatusFilter = 'ALL' | AdminServerStatus;
type SortOrder = 'MOST_MEMBERS' | 'NEWEST' | 'OLDEST';
const STATUS_OPTIONS: AdminSelectOption<StatusFilter>[] = [
    { value: 'ALL', label: 'Tất cả' },
    ...Object.entries(SERVER_STATUS_META).map(([value, meta]) => ({
        value: value as AdminServerStatus,
        label: meta.label,
    })),
];
const SORT_OPTIONS: AdminSelectOption<SortOrder>[] = [
    { value: 'MOST_MEMBERS', label: 'Nhiều thành viên' },
    { value: 'NEWEST', label: 'Mới nhất' },
    { value: 'OLDEST', label: 'Cũ nhất' },
];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function AdminServersPage() {
    const [servers, setServers] = useState<AdminServer[]>(mockServers);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<StatusFilter>('ALL');
    const [sort, setSort] = useState<SortOrder>('MOST_MEMBERS');
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<string | null>(
        () =>
            mockServers.find((server) => server.status === 'LOCKED')?.id ??
            mockServers[0]?.id ??
            null
    );
    const [deleting, setDeleting] = useState(false);
    const [reason, setReason] = useState('');
    const deletion = useAdminDeleteServerMutation();
    const filtered = useMemo(() => {
        const q = search.trim().toLocaleLowerCase('vi');
        return servers
            .filter(
                (server) =>
                    (!q ||
                        [
                            server.name,
                            server.ownerName,
                            server.description,
                        ].some((text) =>
                            text.toLocaleLowerCase('vi').includes(q)
                        )) &&
                    (status === 'ALL' || server.status === status)
            )
            .sort((a, b) =>
                sort === 'MOST_MEMBERS'
                    ? b.memberCount - a.memberCount
                    : sort === 'NEWEST'
                      ? toTimestamp(b.createdAt) - toTimestamp(a.createdAt)
                      : toTimestamp(a.createdAt) - toTimestamp(b.createdAt)
            );
    }, [servers, search, status, sort]);
    const selected =
        filtered.find((server) => server.id === selectedId) ??
        filtered[0] ??
        null;
    const slice = paginate(filtered, page, 8);
    const hasRealId = Boolean(selected && UUID.test(selected.id));
    function closeDelete() {
        if (deletion.isPending) return;
        setDeleting(false);
        setReason('');
        deletion.reset();
    }
    function deleteServer() {
        if (
            !selected ||
            !UUID.test(selected.id) ||
            !reason.trim() ||
            deletion.isPending
        )
            return;
        const id = selected.id;
        deletion.mutate(
            { serverId: id, reason: reason.trim() },
            {
                onSuccess: () => {
                    setServers((current) =>
                        current.filter((item) => item.id !== id)
                    );
                    setSelectedId(null);
                    setDeleting(false);
                    setReason('');
                },
            }
        );
    }
    return (
        <>
            <AdminPageHeader
                title="Server"
                description="Quản lý thông tin các server trên UIT Connect."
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
                    />
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] border-collapse">
                            <thead>
                                <tr className="border-b border-line">
                                    {[
                                        'Server',
                                        'Chủ server',
                                        'Thành viên',
                                        'Hoạt động gần nhất',
                                        'Trạng thái',
                                    ].map((label) => (
                                        <th
                                            scope="col"
                                            key={label}
                                            className={ADMIN_TH_CLASS}
                                        >
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {slice.items.length ? (
                                    slice.items.map((server) => (
                                        <AdminServerRow
                                            key={server.id}
                                            server={server}
                                            selected={server.id === selectedId}
                                            onSelect={() =>
                                                setSelectedId(server.id)
                                            }
                                        />
                                    ))
                                ) : (
                                    <AdminEmptyRow
                                        colSpan={5}
                                        isFiltering={
                                            Boolean(search.trim()) ||
                                            status !== 'ALL'
                                        }
                                        emptyIcon={ServerOff}
                                        emptyTitle="Chưa có server nào"
                                    />
                                )}
                            </tbody>
                        </table>
                    </div>
                    <AdminPagination
                        compact
                        end={slice.end}
                        itemLabel="server"
                        onPageChange={setPage}
                        page={slice.page}
                        start={slice.start}
                        totalItems={filtered.length}
                        totalPages={slice.totalPages}
                    />
                </section>
                {selected && (
                    <aside
                        aria-label="Chi tiết server"
                        className="flex w-full flex-col gap-4 rounded-xl border border-line bg-surface p-5 xl:w-[380px] xl:shrink-0"
                    >
                        <div className="flex items-center gap-3">
                            <PlaceholderPic
                                seed={selected.id}
                                variant="server"
                                className="size-11 rounded-xl"
                            />
                            <div className="min-w-0 flex-1">
                                <h2 className="truncate text-section font-semibold text-strong">
                                    {selected.name}
                                </h2>
                                <p className="text-caption text-faint">
                                    Tạo {formatAdminDate(selected.createdAt)} ·{' '}
                                    {selected.memberCount} thành viên
                                </p>
                            </div>
                            <Button
                                aria-label="Đóng chi tiết server"
                                size="icon"
                                variant="ghost"
                                onClick={() => setSelectedId(null)}
                            >
                                <X aria-hidden="true" className="size-4" />
                            </Button>
                        </div>
                        {selected.status === 'LOCKED' && (
                            <Notice tone="neg">
                                Server đang bị khóa. Chưa có thông tin người
                                khóa và lý do.
                            </Notice>
                        )}
                        <dl>
                            {[
                                ['Chủ server', selected.ownerName],
                                [
                                    'Lĩnh vực',
                                    SERVER_CATEGORY_META[selected.category]
                                        .label,
                                ],
                                ['Báo cáo liên quan', '—'],
                                ['Tin nhắn 30 ngày', '—'],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between gap-3 border-b border-rule py-2 text-label"
                                >
                                    <dt className="text-faint">{label}</dt>
                                    <dd className="font-semibold text-strong">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <Notice
                            tone="info"
                            icon={
                                <Lock
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                            }
                        >
                            Nội dung chat riêng tư không hiển thị cho quản trị
                            viên.
                        </Notice>
                        <div className="mt-auto flex flex-col gap-2">
                            <Button
                                variant="secondary"
                                disabled
                                title="Chưa có API quản trị trạng thái server"
                            >
                                {selected.status === 'LOCKED'
                                    ? 'Mở khóa server'
                                    : 'Khóa server'}
                            </Button>
                            <Button
                                variant="danger"
                                disabled={!hasRealId}
                                title={
                                    !hasRealId
                                        ? 'Không thể xóa server từ dữ liệu minh họa'
                                        : undefined
                                }
                                onClick={() => setDeleting(true)}
                            >
                                Xóa server…
                            </Button>
                        </div>
                    </aside>
                )}
            </div>
            <Modal
                isOpen={deleting}
                onClose={closeDelete}
                isCloseDisabled={deletion.isPending}
                title="Xóa server?"
                size="sm"
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={closeDelete}
                            disabled={deletion.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="danger-fill"
                            onClick={deleteServer}
                            disabled={!reason.trim() || deletion.isPending}
                        >
                            {deletion.isPending ? 'Đang xóa...' : 'Xóa server'}
                        </Button>
                    </>
                }
            >
                <p className="mb-3 text-label text-muted">
                    Server và thành viên sẽ bị xóa. Thao tác không thể hoàn tác.
                </p>
                <label
                    htmlFor="admin-delete-server-reason"
                    className="mb-1 block text-label font-semibold text-strong"
                >
                    Lý do xóa
                </label>
                <textarea
                    id="admin-delete-server-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    disabled={deletion.isPending}
                    className="min-h-24 w-full rounded-lg border border-control bg-surface p-3 text-label text-default focus-visible:outline-2 focus-visible:outline-accent"
                />
                {deletion.isError && (
                    <Notice tone="neg">
                        {getApiErrorMessage(
                            deletion.error,
                            {
                                403: 'Bạn không có quyền xóa server.',
                                404: 'Server không còn tồn tại.',
                            },
                            'Không thể xóa server. Vui lòng thử lại.'
                        )}
                    </Notice>
                )}
            </Modal>
        </>
    );
}
