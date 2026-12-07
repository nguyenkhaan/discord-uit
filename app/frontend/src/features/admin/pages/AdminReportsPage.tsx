import { Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { CountBadge } from '@/components/common/CountBadge';
import { Input } from '@/components/common/Input';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { Tabs } from '@/components/common/Tabs';
import { AdminReportDetail } from '@/features/admin/components/AdminReportDetail';
import { formatAdminAge, toTimestamp } from '@/features/admin/admin.utils';
import {
    useAdminReportsQuery,
    useRemoveReportedContentMutation,
    useUpdateAdminReportMutation,
} from '@/features/report/report.hooks';
import {
    REPORT_REASON_LABELS,
    REPORT_TARGET_LABELS,
    type AdminReportResponse,
    type ReportStatus,
} from '@/features/report/report.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

const OVERDUE_MS = 48 * 60 * 60 * 1000;

/** Báo cáo chờ xử lý quá 48 giờ được đánh dấu đỏ như M04. */
function isOverdue(report: AdminReportResponse) {
    return (
        (report.status === 'OPEN' || report.status === 'IN_REVIEW') &&
        Date.now() - toTimestamp(report.createdAt) > OVERDUE_MS
    );
}

export default function AdminReportsPage() {
    const [tab, setTab] = useState<ReportStatus>('OPEN');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const query = useAdminReportsQuery({
        status: tab,
        q: search.trim() || undefined,
        page,
        size: 20,
    });
    const updateMutation = useUpdateAdminReportMutation();
    const removeMutation = useRemoveReportedContentMutation();

    const reports = query.data?.items ?? [];
    const selected =
        reports.find((item) => item.id === selectedId) ?? reports[0];
    const openCount = query.data?.openCount ?? 0;
    const inReviewCount = query.data?.inReviewCount ?? 0;
    const totalPages = query.data?.totalPages ?? 0;

    function handleStatusChange(status: ReportStatus, resolution: string) {
        if (!selected) return;
        updateMutation.mutate(
            {
                reportId: selected.id,
                request: {
                    status,
                    resolution: resolution.trim() || undefined,
                },
            },
            {
                onSuccess: () => {
                    setSelectedId(null);
                    showToast('Đã cập nhật trạng thái báo cáo.');
                },
                onError: (error) => {
                    showToast(
                        getApiErrorMessage(
                            error,
                            { 404: 'Báo cáo không còn tồn tại.' },
                            'Không thể cập nhật báo cáo.'
                        )
                    );
                },
            }
        );
    }

    function handleRemoveContent(reason: string) {
        if (!selected) return;
        removeMutation.mutate(
            {
                reportId: selected.id,
                request: { reason: reason.trim() },
            },
            {
                onSuccess: () => {
                    setSelectedId(null);
                    showToast('Đã gỡ nội dung vi phạm và đánh dấu đã xử lý.');
                },
                onError: (error) => {
                    showToast(
                        getApiErrorMessage(
                            error,
                            {
                                400: 'Không hỗ trợ gỡ tự động loại đối tượng này.',
                                404: 'Nội dung hoặc báo cáo không còn tồn tại.',
                                409: 'Nội dung này đã được xử lý trước đó.',
                            },
                            'Không thể gỡ nội dung.'
                        )
                    );
                },
            }
        );
    }

    const list = query.isPending ? (
        <div className="space-y-3 p-5">
            {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-16" />
            ))}
        </div>
    ) : query.isError ? (
        <div role="alert" className="px-5 py-8 text-center text-label text-neg">
            Không thể tải danh sách báo cáo.{' '}
            <button
                type="button"
                className="underline"
                onClick={() => void query.refetch()}
            >
                Thử lại
            </button>
        </div>
    ) : reports.length ? (
        reports.map((report) => {
            const reasonLabel =
                REPORT_REASON_LABELS[report.reason] ?? report.reason;
            return (
                <div
                    key={report.id}
                    className={cn(
                        'flex items-center gap-3 border-b border-rule px-5 py-3 transition-colors hover:bg-hovered',
                        selected?.id === report.id &&
                            'bg-raised shadow-[inset_2px_0_var(--accent)]'
                    )}
                >
                    <button
                        type="button"
                        aria-current={
                            selected?.id === report.id ? 'true' : undefined
                        }
                        onClick={() => setSelectedId(report.id)}
                        className="min-w-0 flex-1 rounded text-left focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        <span className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-caption text-faint">
                                {report.id.slice(0, 8)}
                            </span>
                            <Pill tone="neutral">
                                {REPORT_TARGET_LABELS[report.targetType]}
                            </Pill>
                            {report.duplicateCount > 1 && (
                                <Pill tone="warn">
                                    {report.duplicateCount} báo cáo
                                </Pill>
                            )}
                        </span>
                        <span className="mt-1 block truncate text-label font-medium text-strong">
                            {reasonLabel}
                            {report.evidence?.title
                                ? ` · ${report.evidence.title}`
                                : ''}
                        </span>
                    </button>
                    <time
                        className={cn(
                            'shrink-0 text-caption',
                            isOverdue(report) ? 'text-neg' : 'text-faint'
                        )}
                        dateTime={report.createdAt}
                    >
                        {isOverdue(report)
                            ? 'Quá 48 giờ'
                            : formatAdminAge(report.createdAt)}
                    </time>
                </div>
            );
        })
    ) : (
        <p
            role="status"
            className="px-5 py-8 text-center text-label text-muted"
        >
            Không có báo cáo phù hợp.
        </p>
    );

    return (
        <div className="-my-6 flex min-h-[calc(100dvh-3.5rem)] w-full flex-col overflow-hidden bg-surface lg:my-0 lg:min-h-[calc(100dvh-5rem)] lg:flex-row lg:rounded-2xl lg:border lg:border-card lg:shadow-e1">
            <section
                aria-label="Danh sách báo cáo vi phạm"
                className="flex w-full min-w-0 flex-col border-b border-line lg:w-[520px] lg:shrink-0 lg:border-b-0 lg:border-r"
            >
                <div className="flex flex-col gap-3 px-5 pt-5">
                    <h1 className="text-title text-strong">Báo cáo vi phạm</h1>
                    <Input
                        aria-label="Tìm báo cáo"
                        placeholder="Tìm báo cáo, tiêu đề, người dùng…"
                        type="search"
                        startIcon={
                            <Search
                                size={16}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                        }
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(0);
                            setSelectedId(null);
                        }}
                    />
                    <Tabs<ReportStatus>
                        label="Trạng thái báo cáo"
                        className="[&_[role=tablist]]:overflow-x-auto [&_[role=tab]]:shrink-0 [&_[role=tabpanel]]:hidden"
                        value={tab}
                        onValueChange={(next) => {
                            setTab(next);
                            setPage(0);
                            setSelectedId(null);
                        }}
                        items={[
                            {
                                value: 'OPEN',
                                label: (
                                    <>
                                        Chờ xử lý
                                        {openCount > 0 && (
                                            <CountBadge
                                                count={openCount}
                                                className="ml-1.5"
                                            />
                                        )}
                                    </>
                                ),
                                content: null,
                            },
                            {
                                value: 'IN_REVIEW',
                                label: (
                                    <>
                                        Đang xem xét
                                        {inReviewCount > 0 && (
                                            <CountBadge
                                                count={inReviewCount}
                                                className="ml-1.5"
                                            />
                                        )}
                                    </>
                                ),
                                content: null,
                            },
                            {
                                value: 'RESOLVED',
                                label: 'Đã xử lý',
                                content: null,
                            },
                            {
                                value: 'DISMISSED',
                                label: 'Đã bỏ qua',
                                content: null,
                            },
                        ]}
                    />
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">{list}</div>
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-line px-5 py-3">
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={page === 0}
                            onClick={() => setPage((p) => Math.max(0, p - 1))}
                        >
                            Trang trước
                        </Button>
                        <span className="text-caption text-faint tabular-nums">
                            Trang {page + 1} / {totalPages}
                        </span>
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Trang sau
                        </Button>
                    </div>
                )}
            </section>
            {selected ? (
                <AdminReportDetail
                    key={selected.id}
                    report={selected}
                    isBusy={
                        updateMutation.isPending || removeMutation.isPending
                    }
                    onStatusChange={handleStatusChange}
                    onRemoveContent={handleRemoveContent}
                />
            ) : (
                <div className="grid flex-1 place-items-center p-8 text-label text-muted">
                    Chọn một báo cáo để xem chi tiết.
                </div>
            )}
        </div>
    );
}
