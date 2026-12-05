import { Link } from 'react-router-dom';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { useAdminSubmissionsQuery } from '@/features/documents/document.hooks';
import { useAdminForumPostStatusCounts } from '@/features/forum/forum-admin.hooks';

export default function AdminOverviewPage() {
    const documents = useAdminSubmissionsQuery();
    const forum = useAdminForumPostStatusCounts();
    const pending = (documents.data ?? [])
        .filter(
            (item) =>
                item.submissionStatus === 'PENDING_REVIEW' &&
                item.visibilityStatus !== 'REMOVED'
        )
        .sort((a, b) => {
            const aTime = Date.parse(a.submittedAt);
            const bTime = Date.parse(b.submittedAt);
            return (
                (Number.isNaN(aTime) ? Infinity : aTime) -
                (Number.isNaN(bTime) ? Infinity : bTime)
            );
        });
    const pendingPosts = forum.data
        ? (forum.data.find((item) => item.status === 'PENDING_REVIEW')?.count ??
          0)
        : undefined;
    const metrics = [
        { label: 'Báo cáo chờ xử lý', value: undefined },
        {
            label: 'Tài liệu chờ duyệt',
            value: documents.data ? pending.length : undefined,
        },
        { label: 'Bài viết chờ duyệt', value: pendingPosts },
        { label: 'Tài khoản mới (7 ngày)', value: undefined },
    ];
    return (
        <div className="space-y-5">
            <AdminPageHeader
                title="Tổng quan"
                description="Theo dõi hoạt động và nội dung chờ xử lý."
            />
            <section
                aria-label="Thống kê tổng quan"
                className="grid overflow-hidden rounded-xl border border-line bg-surface sm:grid-cols-2 xl:grid-cols-4"
            >
                {metrics.map((metric) => (
                    <div
                        key={metric.label}
                        className="border-b border-rule px-5 py-4 last:border-b-0 sm:border-r xl:border-b-0"
                    >
                        <h2 className="text-label text-muted">
                            {metric.label}
                        </h2>
                        <p className="mt-1 text-[28px] font-bold tabular-nums text-strong">
                            {metric.value ?? '—'}
                        </p>
                        <p className="text-caption text-faint">
                            {metric.value === undefined
                                ? 'Chưa có dữ liệu'
                                : '\u00a0'}
                        </p>
                    </div>
                ))}
            </section>
            <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <section className="rounded-xl border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-section font-semibold text-strong">
                            Nội dung gửi lên · 14 ngày
                        </h2>
                        <span className="text-caption text-faint">
                            Tài liệu + bài viết
                        </span>
                    </div>
                    <div className="relative mt-3">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 560 190"
                            className="h-[190px] w-full"
                        >
                            <line
                                x1="28"
                                x2="560"
                                y1="170"
                                y2="170"
                                stroke="var(--rule)"
                            />
                            <line
                                x1="28"
                                x2="560"
                                y1="120"
                                y2="120"
                                stroke="var(--rule)"
                            />
                            <line
                                x1="28"
                                x2="560"
                                y1="70"
                                y2="70"
                                stroke="var(--rule)"
                            />
                            <line
                                x1="28"
                                x2="560"
                                y1="20"
                                y2="20"
                                stroke="var(--rule)"
                            />
                        </svg>
                        <p className="absolute inset-0 grid place-items-center text-label text-muted">
                            Chưa có dữ liệu thống kê 14 ngày
                        </p>
                    </div>
                </section>
                <section className="overflow-hidden rounded-xl border border-line bg-surface">
                    <div className="flex items-center justify-between gap-2 px-4 py-4">
                        <h2 className="text-section font-semibold text-strong">
                            Tài liệu chờ lâu nhất
                        </h2>
                        <Link
                            to="/admin/documents/list?status=PENDING_REVIEW"
                            className="text-label text-accent-ink hover:underline"
                        >
                            Hàng đợi
                        </Link>
                    </div>
                    {documents.isPending ? (
                        <p className="border-t border-rule p-4 text-label text-muted">
                            Đang tải tài liệu...
                        </p>
                    ) : documents.isError ? (
                        <p
                            role="alert"
                            className="border-t border-rule p-4 text-label text-neg"
                        >
                            Không tải được tài liệu.{' '}
                            <button
                                type="button"
                                className="underline"
                                onClick={() => void documents.refetch()}
                            >
                                Thử lại
                            </button>
                        </p>
                    ) : pending.length === 0 ? (
                        <p className="border-t border-rule p-4 text-label text-muted">
                            Không có tài liệu chờ duyệt.
                        </p>
                    ) : (
                        pending.slice(0, 4).map((item) => (
                            <Link
                                key={item.submissionId}
                                to={`/admin/documents/${item.submissionId}`}
                                className="flex items-center gap-2 border-t border-rule px-4 py-2.5 text-label hover:bg-hovered"
                            >
                                <span className="rounded bg-raised px-1.5 py-1 text-caption font-semibold text-muted">
                                    {item.fileName
                                        .split('.')
                                        .pop()
                                        ?.toUpperCase() || 'TỆP'}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-strong">
                                    {item.title}
                                </span>
                                <time
                                    dateTime={item.submittedAt}
                                    className="shrink-0 text-caption text-faint"
                                >
                                    {Number.isNaN(Date.parse(item.submittedAt))
                                        ? '—'
                                        : new Intl.DateTimeFormat('vi-VN', {
                                              dateStyle: 'short',
                                          }).format(new Date(item.submittedAt))}
                                </time>
                            </Link>
                        ))
                    )}
                </section>
            </div>
            <section className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex items-center justify-between gap-2 px-4 py-4">
                    <h2 className="text-section font-semibold text-strong">
                        Báo cáo mới nhất
                    </h2>
                    <Link
                        to="/admin/reports"
                        className="text-label text-accent-ink hover:underline"
                    >
                        Tất cả báo cáo
                    </Link>
                </div>
                <p className="border-t border-rule p-4 text-label text-muted">
                    Chưa có dữ liệu báo cáo.
                </p>
            </section>
        </div>
    );
}
