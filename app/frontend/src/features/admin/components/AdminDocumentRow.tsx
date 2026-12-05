import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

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
    collectionName,
}: {
    submission: DocumentSubmission;
    /** Tên collection đã gán (thay cho gợi ý AI khi danh sách chưa có dữ liệu đó). */
    collectionName?: string;
}) {
    const status = DOCUMENT_LIST_STATUS[getCurrentDocumentStatus(submission)];
    const submitter = submission.submittedBy || 'Không xác định';
    const href = `/admin/documents/${submission.submissionId}`;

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
            <td className={cn(ADMIN_TD_CLASS, 'text-muted')}>
                {collectionName ? (
                    <span className="flex items-center gap-1.5">
                        <Sparkles
                            size={14}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className="shrink-0"
                        />
                        <span className="truncate">{collectionName}</span>
                    </span>
                ) : (
                    '—'
                )}
            </td>
            <td
                className={cn(
                    ADMIN_TD_CLASS,
                    'text-right text-faint tabular-nums'
                )}
                title="API chưa trả số trang"
            >
                —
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
