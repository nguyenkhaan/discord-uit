import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { useAdminOverviewQuery } from '@/features/admin/admin-overview.hooks';
import { AdminFileType } from '@/features/admin/components/AdminFileType';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { formatAdminAge } from '@/features/admin/admin.utils';
import { useAdminSubmissionsQuery } from '@/features/documents/document.hooks';
import { useAdminForumPostStatusCounts } from '@/features/forum/forum-admin.hooks';
import {
    REPORT_REASON_LABELS,
    REPORT_TARGET_LABELS,
} from '@/features/report/report.type';
import { cn } from '@/lib/utils';

const updatedFormatter = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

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

function shortDayLabel(isoDate: string) {
    const [, month, day] = isoDate.split('-');
    return day && month ? `${day}/${month}` : isoDate;
}

export default function AdminOverviewPage() {
    // Thời điểm mở trang, dùng khi dữ liệu chưa có lần cập nhật nào.
    const [openedAt] = useState(() => Date.now());
    const overview = useAdminOverviewQuery();
    const documents = useAdminSubmissionsQuery();
    const forum = useAdminForumPostStatusCounts();

    const pending = (documents.data ?? [])
        .filter(
            (item) =>
                item.submissionStatus === 'PENDING_REVIEW' &&
                item.visibilityStatus !== 'REMOVED'
        )
        .sort((a, b) => timeOf(a.submittedAt) - timeOf(b.submittedAt));

    const overviewCounts = overview.data?.counts;
    const pendingDocumentsCount =
        overviewCounts?.pendingDocuments ??
        (documents.data ? pending.length : undefined);
    const pendingPostsCount =
        overviewCounts?.pendingForumPosts ??
        (forum.data
            ? (forum.data.find((item) => item.status === 'PENDING_REVIEW')
                  ?.count ?? 0)
            : undefined);

    const oldestAge = pending[0] ? formatAdminAge(pending[0].submittedAt) : '';

    const metrics: ReadonlyArray<{
        label: string;
        value: number | undefined;
        note: string;
        tone: string;
        isPending: boolean;
    }> = [
        {
            label: 'Báo cáo chờ xử lý',
            value: overviewCounts?.pendingReports,
            note:
                overviewCounts != null
                    ? overviewCounts.pendingReports > 0
                        ? 'Cần xem xét'
                        : 'Không có báo cáo tồn'
                    : '\u00A0',
            tone:
                overviewCounts && overviewCounts.pendingReports > 0
                    ? 'text-warn'
                    : 'text-faint',
            isPending: overview.isPending,
        },
        {
            label: 'Tài liệu chờ duyệt',
            value: pendingDocumentsCount,
            note: oldestAge ? `Lâu nhất: ${oldestAge}` : '\u00A0',
            tone: 'text-faint',
            isPending: overview.isPending && documents.isPending,
        },
        {
            label: 'Bài viết chờ duyệt',
            value: pendingPostsCount,
            note: '\u00A0',
            tone: 'text-faint',
            isPending: overview.isPending && forum.isPending,
        },
        {
            label: 'Tài khoản mới (7 ngày)',
            value: overview.data?.newAccounts7Days,
            note:
                overviewCounts != null
                    ? `Tổng: ${overviewCounts.totalAccounts} tài khoản`
                    : '\u00A0',
            tone: 'text-faint',
            isPending: overview.isPending,
        },
    ];

    const updatedAt =
        overview.dataUpdatedAt || documents.dataUpdatedAt || openedAt;
    const series = overview.data?.registrationsByDay7d ?? [];
    const maxCount = Math.max(4, ...series.map((item) => item.count));
    const latestReports = overview.data?.latestPendingReports ?? [];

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
                        {metric.isPending && metric.value === undefined ? (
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
                            Người dùng đăng ký · 7 ngày
                        </h2>
                        <span className="text-caption text-faint">
                            Múi giờ Việt Nam (UTC+7)
                        </span>
                    </div>
                    {overview.isPending ? (
                        <Skeleton className="h-[190px] w-full" />
                    ) : overview.isError ? (
                        <div
                            role="alert"
                            className="grid h-[190px] place-items-center text-label text-neg"
                        >
                            <span>
                                Không tải được biểu đồ đăng ký.{' '}
                                <button
                                    type="button"
                                    className="underline"
                                    onClick={() => void overview.refetch()}
                                >
                                    Thử lại
                                </button>
                            </span>
                        </div>
                    ) : (
                        <svg
                            role="img"
                            aria-label="Biểu đồ người dùng đăng ký 7 ngày gần nhất"
                            viewBox="0 0 560 195"
                            className="h-[195px] w-full"
                        >
                            {[0, 0.5, 1].map((ratio) => {
                                const y = 160 - ratio * 130;
                                const tick = Math.round(maxCount * ratio);
                                return (
                                    <g key={ratio}>
                                        <line
                                            x1="32"
                                            x2="552"
                                            y1={y}
                                            y2={y}
                                            className="stroke-rule"
                                        />
                                        <text
                                            x="24"
                                            y={y + 4}
                                            textAnchor="end"
                                            fontSize="11"
                                            className="fill-faint"
                                        >
                                            {tick}
                                        </text>
                                    </g>
                                );
                            })}
                            {series.map((item, idx) => {
                                const slotWidth = 512 / Math.max(1, series.length);
                                const barWidth = Math.min(38, slotWidth * 0.52);
                                const x =
                                    36 +
                                    idx * slotWidth +
                                    (slotWidth - barWidth) / 2;
                                const barHeight =
                                    item.count > 0
                                        ? Math.max(
                                              6,
                                              (item.count / maxCount) * 130
                                          )
                                        : 2;
                                const y = 160 - barHeight;
                                return (
                                    <g key={item.date}>
                                        <rect
                                            x={x}
                                            y={y}
                                            width={barWidth}
                                            height={barHeight}
                                            rx={5}
                                            className={
                                                item.count > 0
                                                    ? 'fill-accent'
                                                    : 'fill-rule'
                                            }
                                        />
                                        {item.count > 0 && (
                                            <text
                                                x={x + barWidth / 2}
                                                y={y - 6}
                                                textAnchor="middle"
                                                fontSize="11"
                                                className="fill-strong font-medium"
                                            >
                                                {item.count}
                                            </text>
                                        )}
                                        <text
                                            x={x + barWidth / 2}
                                            y={180}
                                            textAnchor="middle"
                                            fontSize="11"
                                            className="fill-faint"
                                        >
                                            {shortDayLabel(item.date)}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    )}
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
                        <div className="flex flex-col items-start gap-2 border-t border-rule p-4">
                            <p className="text-label text-neg">
                                Không tải được hàng đợi tài liệu.
                            </p>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => void documents.refetch()}
                            >
                                Thử lại
                            </Button>
                        </div>
                    ) : pending.length === 0 ? (
                        <p className="border-t border-rule px-4 py-6 text-center text-label text-muted">
                            Không có tài liệu chờ duyệt.
                        </p>
                    ) : (
                        <ul>
                            {pending.slice(0, 4).map((item) => (
                                <li
                                    key={item.submissionId}
                                    className="border-t border-rule"
                                >
                                    <Link
                                        to={`/admin/documents/review/${item.submissionId}`}
                                        className="flex items-center gap-2.5 px-4 py-2.5 transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                                    >
                                        <AdminFileType
                                            fileName={item.fileName}
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-label font-medium text-strong">
                                                {item.title}
                                            </span>
                                            <span className="block truncate text-caption text-faint">
                                                {item.submittedBy ||
                                                    item.fileName}
                                            </span>
                                        </span>
                                        <Pill tone="warn">
                                            {formatAdminAge(item.submittedAt)}
                                        </Pill>
                                    </Link>
                                </li>
                            ))}
                        </ul>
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
                        Xem tất cả
                    </Link>
                </div>
                {overview.isPending ? (
                    <div className="space-y-2 border-t border-rule p-4">
                        {[0, 1].map((key) => (
                            <Skeleton key={key} className="h-10" />
                        ))}
                    </div>
                ) : latestReports.length === 0 ? (
                    <p className="border-t border-rule px-4 py-6 text-center text-label text-muted">
                        Không có báo cáo đang chờ xử lý.
                    </p>
                ) : (
                    <ul>
                        {latestReports.map((report) => (
                            <li
                                key={report.id}
                                className="border-t border-rule"
                            >
                                <Link
                                    to="/admin/reports"
                                    className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                                >
                                    <Pill tone="neutral">
                                        {
                                            REPORT_TARGET_LABELS[
                                                report.targetType
                                            ]
                                        }
                                    </Pill>
                                    <span className="min-w-0 flex-1 truncate text-label font-medium text-strong">
                                        {REPORT_REASON_LABELS[report.reason] ??
                                            report.reason}
                                    </span>
                                    <span className="text-caption text-muted">
                                        {report.reporterName}
                                    </span>
                                    <span className="text-caption text-faint tabular-nums">
                                        {formatAdminAge(report.createdAt)}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}
