import { History } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Notice';
import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import { AdminForumIdentityRevealDialog } from '@/features/admin/components/AdminForumIdentityRevealDialog';
import { formatAdminDate, formatAdminTime } from '@/features/admin/admin.utils';
import type { ForumIdentityTarget } from '@/features/forum/forum.type';
import {
    REPORT_REASON_LABELS,
    REPORT_STATUS_LABELS,
    REPORT_TARGET_LABELS,
    type AdminReportResponse,
    type ReportStatus,
} from '@/features/report/report.type';

const REMOVABLE_TARGETS = new Set([
    'DOCUMENT',
    'FORUM_POST',
    'COMMENT',
    'SERVER',
    'CHAT_MESSAGE',
]);

export function AdminReportDetail({
    report,
    isBusy = false,
    onStatusChange,
    onRemoveContent,
}: {
    report: AdminReportResponse;
    isBusy?: boolean;
    onStatusChange: (status: ReportStatus, resolution: string) => void;
    onRemoveContent: (reason: string) => void;
}) {
    const [note, setNote] = useState(report.resolution ?? '');
    const [revealTarget, setRevealTarget] =
        useState<ForumIdentityTarget | null>(null);

    const isOpen = report.status === 'OPEN' || report.status === 'IN_REVIEW';
    const reasonLabel = REPORT_REASON_LABELS[report.reason] ?? report.reason;
    const targetLabel = REPORT_TARGET_LABELS[report.targetType];
    const reporterName = report.reporterName || 'Thành viên';
    const violatorName = report.evidence?.authorDisplayName || 'Không xác định';
    const canRevealIdentity =
        Boolean(report.evidence?.anonymous) &&
        (report.targetType === 'FORUM_POST' || report.targetType === 'COMMENT');
    const canRemoveContent =
        isOpen && REMOVABLE_TARGETS.has(report.targetType);

    const fields = [
        { label: 'Người báo cáo', value: reporterName },
        { label: 'Người vi phạm', value: violatorName },
        { label: 'Loại vi phạm', value: reasonLabel },
        {
            label: 'Số báo cáo trùng',
            value: String(report.duplicateCount),
        },
    ];

    return (
        <section
            aria-label="Chi tiết báo cáo"
            className="flex min-w-0 flex-1 flex-col gap-5 p-5 md:px-8 md:py-6"
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-label text-muted">
                    {report.id.slice(0, 8)}
                </span>
                <Pill
                    tone={
                        isOpen
                            ? 'warn'
                            : report.status === 'RESOLVED'
                              ? 'pos'
                              : 'neutral'
                    }
                >
                    {REPORT_STATUS_LABELS[report.status]}
                </Pill>
                <time
                    className="ml-auto text-caption text-faint"
                    dateTime={report.createdAt}
                >
                    Báo cáo lúc {formatAdminTime(report.createdAt)},{' '}
                    {formatAdminDate(report.createdAt)}
                </time>
            </div>
            <h2 className="text-xl leading-tight font-bold tracking-[-0.02em] text-strong">
                {reasonLabel} trong {targetLabel.toLocaleLowerCase('vi')}
            </h2>
            <div className="space-y-2">
                <p className="text-caption text-faint">
                    Nội dung bị báo cáo · bản chụp lúc báo cáo
                </p>
                <div className="space-y-2 rounded-xl border border-line bg-raised p-4">
                    <div className="flex items-center gap-2">
                        <UserAvatar name={violatorName} size={24} />
                        <span className="text-label font-semibold text-strong">
                            {violatorName}
                        </span>
                        {report.evidence?.title && (
                            <span className="truncate text-caption text-faint">
                                {report.evidence.title}
                            </span>
                        )}
                    </div>
                    {report.evidence?.excerpt ? (
                        <p className="text-label text-default">
                            {report.evidence.excerpt}
                        </p>
                    ) : (
                        <p className="text-label text-muted">
                            Chưa có trích đoạn nội dung bị báo cáo.
                        </p>
                    )}
                    {report.description && (
                        <p className="border-t border-rule pt-2 text-caption text-muted">
                            Mô tả từ người báo cáo: {report.description}
                        </p>
                    )}
                </div>
            </div>
            <dl className="grid gap-x-6 sm:grid-cols-2">
                {fields.map((field) => (
                    <div
                        key={field.label}
                        className="flex items-center gap-2 border-b border-rule py-2 text-label"
                    >
                        <dt className="flex-1 text-faint">{field.label}</dt>
                        <dd className="text-right font-semibold text-strong">
                            {field.label === 'Người báo cáo' && (
                                <UserAvatar
                                    name={reporterName}
                                    src={report.reporterAvatarUrl}
                                    size={18}
                                    className="mr-1 align-middle"
                                />
                            )}
                            {field.value}
                            {field.label === 'Người vi phạm' &&
                                canRevealIdentity && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setRevealTarget({
                                                type:
                                                    report.targetType ===
                                                    'FORUM_POST'
                                                        ? 'FORUM_POST'
                                                        : 'COMMENT',
                                                id: report.targetId,
                                                label:
                                                    report.evidence?.title ||
                                                    targetLabel,
                                            })
                                        }
                                        className="ml-2 text-caption text-accent-ink hover:underline"
                                    >
                                        Xem danh tính
                                    </button>
                                )}
                        </dd>
                    </div>
                ))}
            </dl>
            <div>
                <label
                    className="mb-1.5 block text-label font-semibold text-default"
                    htmlFor="report-resolution-note"
                >
                    Ghi chú xử lý
                </label>
                <textarea
                    id="report-resolution-note"
                    value={note}
                    disabled={!isOpen || isBusy}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Ghi lại lý do quyết định (bắt buộc khi gỡ nội dung)…"
                    className="min-h-[72px] w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
                />
            </div>
            <Notice
                tone="info"
                icon={
                    <History aria-hidden="true" className="size-4 shrink-0" />
                }
            >
                Xem danh tính ẩn danh và mọi thao tác xử lý báo cáo đều được ghi
                vào nhật ký kiểm toán kèm lý do.
            </Notice>
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    variant="danger"
                    disabled={!canRemoveContent || !note.trim() || isBusy}
                    title={
                        !note.trim() && canRemoveContent
                            ? 'Nhập ghi chú xử lý trước khi gỡ nội dung'
                            : undefined
                    }
                    onClick={() => onRemoveContent(note)}
                >
                    Gỡ nội dung
                </Button>
                <span className="flex-1" />
                <Button
                    variant="ghost"
                    disabled={!isOpen || isBusy}
                    onClick={() => onStatusChange('DISMISSED', note)}
                >
                    Bỏ qua báo cáo
                </Button>
                <Button
                    disabled={!isOpen || isBusy}
                    onClick={() => onStatusChange('RESOLVED', note)}
                >
                    Đánh dấu đã xử lý
                </Button>
            </div>
            {revealTarget && (
                <AdminForumIdentityRevealDialog
                    target={revealTarget}
                    onClose={() => setRevealTarget(null)}
                />
            )}
        </section>
    );
}
