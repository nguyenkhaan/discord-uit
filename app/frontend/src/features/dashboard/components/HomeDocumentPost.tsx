import { Download, Eye, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Card } from '@/components/common/Card';
import { Chip } from '@/components/common/Chip';
import { Pill } from '@/components/common/Pill';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import { usePublicDocumentDownloadMutation } from '@/features/documents/document.hooks';
import type { PublicDocument } from '@/features/documents/document.type';
import { formatForumTime } from '@/features/forum/forum.utils';
import { showToast } from '@/lib/toast';

/** Tài liệu mới duyệt trong feed Trang chủ (U01). */
export function HomeDocumentPost({ document }: { document: PublicDocument }) {
    const download = usePublicDocumentDownloadMutation();
    const href = `/documents/${document.slug}`;
    const collection = document.collectionSlugs[0];

    async function downloadDocument() {
        if (download.isPending) return;
        try {
            window.location.assign(await download.mutateAsync(document.slug));
        } catch {
            showToast('Không thể tải tài liệu. Vui lòng thử lại.');
        }
    }

    return (
        <Card as="article" padding="none" className="px-5 py-4">
            <div className="mb-3 flex items-center gap-2.5">
                <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink"
                >
                    <FileText size={18} strokeWidth={1.6} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body font-semibold text-strong">
                        {document.uploaderName || 'Người chia sẻ'}
                    </span>
                    <span className="truncate text-caption text-faint">
                        đã duyệt tài liệu
                        {collection && (
                            <>
                                {' vào '}
                                <span className="text-accent-ink">
                                    {collection}
                                </span>
                            </>
                        )}
                        {document.publishedAt && (
                            <>
                                {' · '}
                                <time dateTime={document.publishedAt}>
                                    {formatForumTime(document.publishedAt)}
                                </time>
                            </>
                        )}
                    </span>
                </div>
                <Pill tone="pos">Mới duyệt</Pill>
            </div>
            <div className="flex items-start gap-4">
                <Link
                    to={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="w-[132px] shrink-0"
                >
                    <DocumentThumb
                        fileName={document.fileName}
                        title={document.title}
                    />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h2 className="text-[17px] leading-[1.35] font-semibold text-strong">
                        <Link to={href} className="hover:text-accent-ink">
                            {document.title}
                        </Link>
                    </h2>
                    {document.description && (
                        <p className="line-clamp-2 text-body text-muted">
                            {document.description}
                        </p>
                    )}
                    {document.tagSlugs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {document.tagSlugs.map((tag) => (
                                <Chip key={tag}>#{tag}</Chip>
                            ))}
                        </div>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Button
                            size="sm"
                            disabled={download.isPending}
                            onClick={() => void downloadDocument()}
                        >
                            <Download
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                            {download.isPending ? 'Đang tải…' : 'Tải xuống'}
                        </Button>
                        <Link
                            to={href}
                            className={buttonVariants({
                                variant: 'secondary',
                                size: 'sm',
                            })}
                        >
                            <Eye
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                            Xem trước
                        </Link>
                    </div>
                </div>
            </div>
        </Card>
    );
}
