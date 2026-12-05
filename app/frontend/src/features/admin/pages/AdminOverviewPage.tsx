import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { AdminFileType } from '@/features/admin/components/AdminFileType';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { formatAdminAge } from '@/features/admin/admin.utils';
import { useAdminSubmissionsQuery } from '@/features/documents/document.hooks';
import { useAdminForumPostStatusCounts } from '@/features/forum/forum-admin.hooks';
import { cn } from '@/lib/utils';

const updatedFormatter = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

const CHART_GRID = [
    { y: 170, label: '0' },
    { y: 120, label: '10' },
    { y: 70, label: '20' },
    { y: 20, label: '30' },
] as const;

function timeOf(value: string) {
    const time = Date.parse(value);
    return Number.isNaN(time) ? Infinity : time;
}

/** Ngày giờ dạng "09:42, 05/12/2026" như dòng "Cập nhật lúc" của M01. */
function formatUpdatedAt(time: number) {
    const parts = updatedFormatter.formatToParts(new Date(time));
    const get = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((part) => part.type === type)?.value ?? '';
    return `${get('hour')}:${get('minute')}, ${get('day')}/${get('month')}/${get('year')}`;
}

export default function AdminOverviewPage() {
    // Thời điểm mở trang, dùng khi dữ liệu chưa có lần cập nhật nào.
    const [openedAt] = useState(() => Date.now());
    const documents = useAdminSubmissionsQuery();
    const forum = useAdminForumPostStatusCounts();
    const pending = (documents.data ?? [])
        .filter(
            (item) =>
                item.submissionStatus === 'PENDING_REVIEW' &&
                item.visibilityStatus !== 'REMOVED'
        )
        .sort((a, b) => timeOf(a.submittedAt) - timeOf(b.submittedAt));
    const pendingPosts = forum.data
        ? (forum.data.find((item) => item.status === 'PENDING_REVIEW')?.count ??
          0)
        : undefined;
    const oldestAge = pending[0] ? formatAdminAge(pending[0].submittedAt) : '';
    const metrics: ReadonlyArray<{
        label: string;
        value: number | undefined;
        note: string;
        tone: string;
    }> = [
        {
            label: 'Báo cáo chờ xử lý',
            value: undefined,
            note: 'Chưa có dữ liệu',
            tone: 'text-faint',
        },
        {
            label: 'Tài liệu chờ duyệt',
            value: documents.data ? pending.length : undefined,
            note: oldestAge ? `Lâu nhất: ${oldestAge}` : ' ',
            tone: 'text-faint',
        },
        {
            label: 'Bài viết chờ duyệt',
            value: pendingPosts,
            note: ' ',
            tone: 'text-faint',
        },
        {
            label: 'Tài khoản mới (7 ngày)',
            value: undefined,
            note: 'Chưa có dữ liệu',
            tone: 'text-faint',
        },
    ];
    const updatedAt = documents.dataUpdatedAt || openedAt;

    return (
        <div className="flex flex-col gap-5">
            <AdminPageHeader
                title="Tổng quan"
                description={`Cập nhật lúc ${formatUpdatedAt(updatedAt)}`}
            />
            <Card
                as="section"
                padding="none"
                aria-label="Thống kê tổng quan"
                className="grid sm:grid-cols-2 xl:grid-cols-4"
            >
                {metrics.map((metric, index) => (
                    <div
                        key={metric.label}
                        className={cn(
                            'px-5 py-4',
                            index > 0 && 'border-t border-rule sm:border-t-0',
                            index % 2 === 1 && 'sm:border-l sm:border-rule',
                            index === 2 &&
                                'sm:border-t sm:border-rule xl:border-t-0 xl:border-l',
                            index === 3 && 'sm:border-t xl:border-t-0'
                        )}
                    >
                        <h2 className="text-caption text-muted">
                            {metric.label}
                        </h2>
                        {documents.isPending &&
                        metric.value === undefined &&
                        index === 1 ? (
                            <Skeleton className="mt-1.5 h-8 w-16" />
                        ) : (
                            <p className="mt-1 text-[26px] leading-tight font-semibold text-strong tabular-nums">
                                {metric.value ?? '—'}
                            </p>
                        )}
                        <p className={cn('mt-0.5 text-caption', metric.tone)}>
                            {metric.note}
                        </p>
                    </div>
                ))}
            </Card>
            <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <Card as="section" padding="lg" className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="flex-1 text-section font-semibold text-strong">
                            Nội dung gửi lên · 14 ngày
                        </h2>
                        <span className="text-caption text-faint">
                            Tài liệu + bài viết
                        </span>
                    </div>
                    <div className="relative">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 560 190"
                            className="h-[190px] w-full"
                        >
                            {CHART_GRID.map(({ y, label }) => (
                                <g key={y}>
                                    <line
                                        x1="28"
                                        x2="560"
                                        y1={y}
                                        y2={y}
                                        className="stroke-rule"
                                    />
                                    <text
                                        x="0"
                                        y={y + 4}
                                        fontSize="11"
                                        className="fill-faint"
                                    >
                                        {label}
                                    </text>
                                </g>
                            ))}
                        </svg>
                        <p className="absolute inset-0 grid place-items-center text-label text-muted">
                            Chưa có dữ liệu thống kê 14 ngày
                        </p>
                    </div>
                </Card>
                <Card
                    as="section"
                    padding="none"
                    className="flex flex-col overflow-hidden"
                >
                    <div className="flex items-center gap-2 p-4 pb-2">
                        <h2 className="flex-1 text-section font-semibold text-strong">
                            Tài liệu chờ lâu nhất
                        </h2>
                        <Link
                            to="/admin/documents/list?status=PENDING_REVIEW"
                            className="text-caption text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                        >
                            Hàng đợi
                        </Link>
                    </div>
                    {documents.isPending ? (
                        <div className="flex flex-col">
                            {[0, 1, 2, 3].map((key) => (
                                <div
                                    key={key}
                                    className="flex items-center gap-2 border-t border-rule px-4 py-2.5"
                                >
                                    <Skeleton className="h-[34px] w-7" />
                                    <Skeleton className="h-4 flex-1" />
                                </div>
                            ))}
                        </div>
                    ) : documents.isError ? (
                        <div
                            role="alert"
                            className="flex items-center justify-between gap-2 border-t border-rule px-4 py-3 text-label text-neg"
                        >
                            Không tải được tài liệu.
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => void documents.refetch()}
                            >
                                Thử lại
                            </Button>
                        </div>
                    ) : pending.length === 0 ? (
                        <p className="border-t border-rule px-4 py-3 text-label text-muted">
                            Không có tài liệu chờ duyệt.
                        </p>
                    ) : (
                        pending.slice(0, 4).map((item, index) => {
                            const age = formatAdminAge(item.submittedAt) || '—';
                            return (
                                <Link
                                    key={item.submissionId}
                                    to={`/admin/documents/${item.submissionId}`}
                                    className="flex items-center gap-2 border-t border-rule px-4 py-2.5 text-label transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                                >
                                    <AdminFileType fileName={item.fileName} />
                                    <span className="min-w-0 flex-1 truncate text-default">
                                        {item.title}
                                    </span>
                                    {index === 0 ? (
                                        <Pill tone="warn">{age}</Pill>
                                    ) : (
                                        <span className="shrink-0 text-caption text-faint">
                                            {age}
                                        </span>
                                    )}
                                </Link>
                            );
                        })
                    )}
                </Card>
            </div>
            <Card as="section" padding="none" className="overflow-hidden">
                <div className="flex items-center gap-2 p-4 pb-2">
                    <h2 className="flex-1 text-section font-semibold text-strong">
                        Báo cáo mới nhất
                    </h2>
                    <Link
                        to="/admin/reports"
                        className="text-caption text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        Tất cả báo cáo
                    </Link>
                </div>
                <p className="border-t border-rule px-4 py-3 text-label text-muted">
                    Chưa có dữ liệu báo cáo.
                </p>
            </Card>
        </div>
    );
}
