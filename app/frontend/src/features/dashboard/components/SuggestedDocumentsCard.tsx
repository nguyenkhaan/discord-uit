import { CalendarDays, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { DashboardQueryState } from '@/features/dashboard/dashboard.type';
import { formatFileSize } from '@/features/documents/document.format';
import type { PublicDocument } from '@/features/documents/document.type';
import { formatForumTime } from '@/features/forum/forum.utils';

import { DashboardCardState, SectionCard } from './shared';

interface SuggestedDocumentsCardProps extends DashboardQueryState {
    documents: PublicDocument[];
}

/** Đuôi file in hoa để hiện nhãn loại tài liệu, VD: PDF */
function fileExtension(fileName: string): string {
    const dot = fileName.lastIndexOf('.');
    return dot > 0 ? fileName.slice(dot + 1).toUpperCase() : 'FILE';
}

/** Tài liệu công khai mới cập nhật */
export function SuggestedDocumentsCard({ documents, isPending, isError }: SuggestedDocumentsCardProps) {
    return (
        <SectionCard title="Gợi ý tài liệu" viewAllTo="/documents">
            <DashboardCardState
                emptyText="Chưa có tài liệu công khai."
                isEmpty={documents.length === 0}
                isError={isError}
                isPending={isPending}
                rows={4}
            >
                <ul className="divide-y divide-line-subtle">
                    {documents.map((document) => {
                        const tags = [...document.collectionSlugs, ...document.tagSlugs].slice(0, 3);
                        return (
                            <li key={document.documentId} className="py-1 first:pt-0 last:pb-0">
                                <Link
                                    to={`/documents/${document.slug}`}
                                    className="flex items-start gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                                >
                                    <span className="grid h-14 w-12 shrink-0 place-items-center rounded-lg border border-line-subtle bg-surface-subtle text-muted">
                                        <FileText aria-hidden="true" className="size-5" />
                                        <span className="text-[10px] font-semibold">{fileExtension(document.fileName)}</span>
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-heading" title={document.title}>
                                            {document.title}
                                        </p>
                                        <p className="mt-0.5 flex items-center gap-2 text-xs text-foreground-secondary">
                                            <span>{formatFileSize(document.sizeBytes)}</span>
                                            {document.publishedAt && (
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarDays aria-hidden="true" className="size-3.5" />
                                                    {formatForumTime(document.publishedAt)}
                                                </span>
                                            )}
                                        </p>
                                        {tags.length > 0 && (
                                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                {tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        title={tag}
                                                        className="max-w-40 truncate rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-foreground-secondary"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </DashboardCardState>
        </SectionCard>
    );
}
