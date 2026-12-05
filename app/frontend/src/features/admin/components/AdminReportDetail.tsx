import { History } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Notice';
import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
    REPORT_STATUS_META,
    REPORT_TARGET_META,
    VIOLATION_TYPE_META,
} from '@/features/admin/admin.meta';
import type { AdminReport, ReportStatus } from '@/features/admin/admin.type';
import { formatAdminDate, formatAdminTime } from '@/features/admin/admin.utils';

export function AdminReportDetail({
    report,
    onStatusChange,
}: {
    report: AdminReport;
    onStatusChange: (status: ReportStatus) => void;
}) {
    const [note, setNote] = useState('');
    const status = REPORT_STATUS_META[report.status];
    const fields = [
        { label: 'Người báo cáo', value: report.reporter.name },
        { label: 'Người vi phạm', value: report.violator.name },
        {
            label: 'Loại vi phạm',
            value: VIOLATION_TYPE_META[report.violationType].label,
        },
        { label: 'Số báo cáo trùng', value: '—' },
    ];
    return (
        <section
            aria-label="Chi tiết báo cáo"
            className="flex min-w-0 flex-1 flex-col gap-5 p-5 md:px-8 md:py-6"
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-label text-muted">
                    {report.id}
                </span>
                <Pill
                    tone={
                        report.status === 'PENDING'
                            ? 'warn'
                            : report.status === 'RESOLVED'
                              ? 'pos'
                              : 'neutral'
                    }
                >
                    {report.status === 'PENDING' ? 'Chờ xử lý' : status.label}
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
                {VIOLATION_TYPE_META[report.violationType].label} trong{' '}
                {REPORT_TARGET_META[report.targetType].label.toLocaleLowerCase(
                    'vi'
                )}
            </h2>
            <div className="space-y-2">
                <p className="text-caption text-faint">
                    Nội dung bị báo cáo · bản chụp lúc báo cáo
                </p>
                <div className="space-y-2 rounded-xl border border-line bg-raised p-4">
                    <div className="flex items-center gap-2">
                        <UserAvatar name={report.violator.name} size={24} />
                        <span className="text-label font-semibold text-strong">
                            {report.violator.name}
                        </span>
                        <span className="text-caption text-faint">
                            {report.title}
                        </span>
                    </div>
                    <p className="text-label text-muted">
                        Chưa có bản chụp nội dung bị báo cáo.
                    </p>
                    <p className="text-label text-default">
                        {report.description}
                    </p>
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
                                    name={report.reporter.name}
                                    size={18}
                                    className="mr-1 align-middle"
                                />
                            )}
                            {field.value}
                            {field.label === 'Người vi phạm' && (
                                <button
                                    type="button"
                                    disabled
                                    title="Chưa có thông tin danh tính ẩn danh"
                                    className="ml-2 text-caption text-accent-ink opacity-60"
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
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Ghi lại lý do quyết định (bắt buộc khi gỡ nội dung)…"
                    className="min-h-[72px] w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
                />
            </div>
            <Notice
                tone="info"
                icon={
                    <History aria-hidden="true" className="size-4 shrink-0" />
                }
            >
                Xem danh tính ẩn danh sẽ được ghi vào nhật ký kiểm toán kèm lý
                do.
            </Notice>
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    variant="danger"
                    disabled
                    title="Chưa có API xử lý báo cáo"
                >
                    Gỡ nội dung
                </Button>
                <span className="flex-1" />
                <Button
                    variant="ghost"
                    disabled={report.status !== 'PENDING'}
                    onClick={() => onStatusChange('DISMISSED')}
                >
                    Bỏ qua báo cáo
                </Button>
                <Button
                    disabled={report.status !== 'PENDING'}
                    onClick={() => onStatusChange('RESOLVED')}
                >
                    Đánh dấu đã xử lý
                </Button>
            </div>
        </section>
    );
}
