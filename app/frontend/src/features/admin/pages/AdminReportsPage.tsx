import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Pill } from '@/components/common/Pill';
import { Tabs } from '@/components/common/Tabs';
import { AdminReportDetail } from '@/features/admin/components/AdminReportDetail';
import { mockReports } from '@/features/admin/admin.mock';
import {
    REPORT_TARGET_META,
    VIOLATION_TYPE_META,
} from '@/features/admin/admin.meta';
import type { AdminReport, ReportStatus } from '@/features/admin/admin.type';
import { formatAdminDate, toTimestamp } from '@/features/admin/admin.utils';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

export default function AdminReportsPage() {
    const [reports, setReports] = useState<AdminReport[]>(mockReports);
    const [tab, setTab] = useState<ReportStatus>('PENDING');
    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(
        () => mockReports.find((item) => item.status === 'PENDING')?.id ?? null
    );
    const filtered = useMemo(() => {
        const q = search.trim().toLocaleLowerCase('vi');
        return reports
            .filter(
                (item) =>
                    item.status === tab &&
                    (!q ||
                        [
                            item.id,
                            item.title,
                            item.description,
                            item.reporter.name,
                            item.violator.name,
                        ].some((value) =>
                            value.toLocaleLowerCase('vi').includes(q)
                        ))
            )
            .sort(
                (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt)
            );
    }, [reports, search, tab]);
    const selected =
        filtered.find((item) => item.id === selectedId) ?? filtered[0];
    const pendingCount = reports.filter(
        (item) => item.status === 'PENDING'
    ).length;
    function updateStatus(status: ReportStatus) {
        if (!selected) return;
        setReports((items) =>
            items.map((item) =>
                item.id === selected.id ? { ...item, status } : item
            )
        );
        setSelectedId(null);
        showToast('Đã cập nhật trạng thái trong dữ liệu minh họa.');
    }
    const list = filtered.length ? (
        filtered.map((report) => (
            <div
                key={report.id}
                className={cn(
                    'flex items-center gap-3 border-b border-rule px-5 py-3 hover:bg-hovered',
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
                            {report.id}
                        </span>
                        <Pill tone="neutral">
                            {REPORT_TARGET_META[report.targetType].label}
                        </Pill>
                    </span>
                    <span className="mt-1 block truncate text-label font-medium text-strong">
                        {VIOLATION_TYPE_META[report.violationType].label}
                    </span>
                </button>
                <time
                    className="hidden shrink-0 text-caption text-faint sm:block"
                    dateTime={report.createdAt}
                >
                    {formatAdminDate(report.createdAt)}
                </time>
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedId(report.id)}
                >
                    Xử lý
                </Button>
            </div>
        ))
    ) : (
        <p
            role="status"
            className="px-5 py-8 text-center text-label text-muted"
        >
            Không có báo cáo phù hợp.
        </p>
    );
    return (
        <div className="-my-6 flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden bg-surface lg:flex-row">
            <section
                aria-label="Danh sách báo cáo vi phạm"
                className="flex w-full min-w-0 flex-col border-b border-line lg:w-[520px] lg:shrink-0 lg:border-b-0 lg:border-r"
            >
                <div className="space-y-3 px-5 pt-5">
                    <h1 className="text-title font-bold text-strong">
                        Báo cáo vi phạm
                    </h1>
                    <Input
                        aria-label="Tìm báo cáo"
                        placeholder="Tìm báo cáo, tiêu đề, người dùng…"
                        type="search"
                        startIcon={<Search className="size-4" />}
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setSelectedId(null);
                        }}
                    />
                    <Tabs<ReportStatus>
                        label="Trạng thái báo cáo"
                        className="[&_[role=tablist]]:overflow-x-auto [&_[role=tab]]:shrink-0 [&_[role=tabpanel]]:hidden"
                        value={tab}
                        onValueChange={(next) => {
                            setTab(next);
                            setSelectedId(null);
                        }}
                        items={[
                            {
                                value: 'PENDING',
                                label: `Chờ xử lý · ${pendingCount}`,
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
            </section>
            {selected ? (
                <AdminReportDetail
                    key={selected.id}
                    report={selected}
                    onStatusChange={updateStatus}
                />
            ) : (
                <div className="flex min-h-60 flex-1 items-center justify-center p-8 text-label text-muted">
                    Chọn báo cáo để xem chi tiết.
                </div>
            )}
        </div>
    );
}
