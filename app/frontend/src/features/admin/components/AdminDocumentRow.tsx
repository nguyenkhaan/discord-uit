import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import { Pill } from '@/components/common/Pill';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
    DOCUMENT_LIST_STATUS,
    isLongPending,
} from '@/features/admin/admin-document-list.utils';
import { getCurrentDocumentStatus } from '@/features/admin/admin-document-status.utils';
import { formatAdminAge } from '@/features/admin/admin.utils';
import { ADMIN_TD_CLASS } from '@/features/admin/components/adminVariants';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import type { DocumentSubmission } from '@/features/documents/document.type';
import { cn } from '@/lib/utils';

/** Một hàng của bảng M05; bấm tiêu đề để mở trang duyệt. */
export function AdminDocumentRow({
    submission,
}: {
    submission: DocumentSubmission;
}) {
    const status = DOCUMENT_LIST_STATUS[getCurrentDocumentStatus(submission)];
    const submitter = submission.submittedBy || 'Không xác định';
    const href = `/admin/documents/${submission.submissionId}`;
    const suggestions = submission.aiSuggestedCollectionNames.join(', ');
    const suggestionRef = useRef<HTMLSpanElement>(null);
    const [expandedFor, setExpandedFor] = useState<string | null>(null);
    const [truncation, setTruncation] = useState({ text: '', value: false });
    const expanded = expandedFor === suggestions;
    const truncated = truncation.text === suggestions && truncation.value;

    useEffect(() => {
        const element = suggestionRef.current;
        if (!element || expanded) return;
        const measure = () => setTruncation({ text: suggestions, value: element.scrollHeight > element.clientHeight + 1 });
        const frame = requestAnimationFrame(measure);
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(element);
        return () => { cancelAnimationFrame(frame); observer?.disconnect(); };
    }, [expanded, suggestions]);

    return (
        <tr className="border-b border-rule transition-colors last:border-b-0 hover:bg-hovered">
            <td className={ADMIN_TD_CLASS}>
                <div className="flex items-center gap-3">
                    <DocumentThumb
                        fileName={submission.fileName}
                        title={submission.title}
                        label=""
                        className="w-[34px]"
                    />
                    <Link
                        to={href}
                        className="min-w-0 truncate rounded font-medium text-strong hover:text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        {submission.title}
                    </Link>
                </div>
            </td>
            <td className={ADMIN_TD_CLASS}>
                <span className="flex items-center gap-1.5">
                    <UserAvatar name={submitter} size={20} />
                    <span className="truncate text-muted">{submitter}</span>
                </span>
            </td>
            <td className={cn(ADMIN_TD_CLASS, 'min-w-0 text-muted')}>
                {submission.aiSuggestedCollectionNames.length > 0 ? (
                    <div className="flex min-w-0 items-start gap-1.5">
                        <Sparkles
                            size={14}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                            <span ref={suggestionRef} className={cn('block break-words', !expanded && 'line-clamp-2')}>{suggestions}</span>
                            {truncated && <button type="button" aria-expanded={expanded} onClick={() => setExpandedFor(expanded ? null : suggestions)} className="mt-1 text-caption text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent">{expanded ? 'Thu gọn' : 'Xem thêm'}</button>}
                        </div>
                    </div>
                ) : (
                    submission.submissionStatus === 'PENDING_PROCESSING' ? 'Đang phân tích…' : '—'
                )}
            </td>
            <td
                className={cn(
                    ADMIN_TD_CLASS,
                    'text-right text-faint tabular-nums'
                )}
            >
                {submission.pageCount ?? '—'}
            </td>
            <td className={ADMIN_TD_CLASS}>
                <Pill tone={status.tone}>{status.label}</Pill>
            </td>
            <td
                className={cn(
                    ADMIN_TD_CLASS,
                    'whitespace-nowrap',
                    isLongPending(submission) ? 'text-warn' : 'text-muted'
                )}
            >
                <time dateTime={submission.submittedAt}>
                    {formatAdminAge(submission.submittedAt) || '—'}
                </time>
            </td>
        </tr>
    );
}
