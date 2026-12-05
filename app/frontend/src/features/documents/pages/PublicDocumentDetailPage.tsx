import { Download, FileText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { ShareToServerButton } from '@/features/chat/components/ShareToServerButton';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import { formatFileSize } from '@/features/documents/document.format';
import {
    usePublicDocumentDownloadMutation,
    usePublicDocumentFileQuery,
    usePublicDocumentQuery,
    usePublicDocumentsQuery,
} from '@/features/documents/document.hooks';
import type { PublicDocument } from '@/features/documents/document.type';
import { getApiErrorStatus } from '@/lib/api-error';

function RelatedDocuments({
    collectionSlug,
    currentId,
}: {
    collectionSlug: string;
    currentId: string;
}) {
    const query = usePublicDocumentsQuery({ collectionSlug, limit: 4 });
    const items = (query.data ?? [])
        .filter((item) => item.documentId !== currentId)
        .slice(0, 3);
    return (
        <section>
            <h2 className="text-section font-semibold text-strong">
                Tài liệu liên quan
            </h2>
            {query.isPending ? (
                <Skeleton className="mt-3 h-20" />
            ) : query.isError ? (
                <p className="mt-3 text-caption text-neg">
                    Không thể tải tài liệu liên quan.
                </p>
            ) : items.length === 0 ? (
                <EmptyState title="Chưa có tài liệu liên quan" />
            ) : (
                <div className="mt-3 space-y-3">
                    {items.map((item) => (
                        <Link
                            key={item.documentId}
                            to={`/documents/${item.slug}`}
                            className="flex items-center gap-3"
                        >
                            <DocumentThumb
                                fileName={item.fileName}
                                className="w-12 shrink-0"
                            />
                            <span className="line-clamp-2 text-caption font-medium text-strong">
                                {item.title}
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
function Info({
    document,
    onDownload,
    isDownloading,
    isError,
}: {
    document: PublicDocument;
    onDownload: () => void;
    isDownloading: boolean;
    isError: boolean;
}) {
    const type = document.fileName.split('.').pop()?.toUpperCase() || 'TỆP';
    return (
        <div className="flex flex-col gap-5">
            <div className="space-y-2.5">
                <div className="flex gap-2">
                    <Pill tone="pos">Đã duyệt</Pill>
                    <Pill tone="neutral">{type}</Pill>
                </div>
                <h1 className="break-words text-xl leading-[1.3] font-bold text-strong">
                    {document.title}
                </h1>
                {document.publishedAt && (
                    <p className="text-caption text-faint">
                        Công khai{' '}
                        {new Intl.DateTimeFormat('vi-VN', {
                            dateStyle: 'medium',
                        }).format(new Date(document.publishedAt))}
                    </p>
                )}
            </div>
            <div className="space-y-2">
                <Button
                    size="lg"
                    fullWidth
                    disabled={isDownloading}
                    onClick={onDownload}
                >
                    <Download aria-hidden="true" size={16} />
                    {isDownloading ? 'Đang chuẩn bị...' : 'Tải xuống'}
                </Button>
                {isError && (
                    <p role="alert" className="text-label text-neg">
                        Không thể tải tài liệu. Vui lòng thử lại.
                    </p>
                )}
                {document.documentId && (
                    <ShareToServerButton
                        contentId={document.documentId}
                        contentType="DOCUMENT"
                        title={document.title}
                    />
                )}
            </div>
            <dl className="text-label">
                <div className="flex justify-between gap-4 border-b border-rule py-2">
                    <dt className="text-faint">Bộ sưu tập</dt>
                    <dd className="text-right text-strong">
                        {document.collectionSlugs.length
                            ? document.collectionSlugs.join(', ')
                            : 'Chưa phân loại'}
                    </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-rule py-2">
                    <dt className="text-faint">Kích thước</dt>
                    <dd className="text-strong">
                        {formatFileSize(document.sizeBytes)}
                    </dd>
                </div>
            </dl>
            <div className="flex flex-wrap gap-1.5">
                {document.tagSlugs.map((tag) => (
                    <Link
                        key={tag}
                        to={`/documents?tag=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-line px-2.5 py-1 text-caption text-muted hover:bg-hovered"
                    >
                        #{tag}
                    </Link>
                ))}
            </div>
            {document.collectionSlugs[0] ? (
                <RelatedDocuments
                    collectionSlug={document.collectionSlugs[0]}
                    currentId={document.documentId}
                />
            ) : (
                <section>
                    <h2 className="text-section font-semibold text-strong">
                        Tài liệu liên quan
                    </h2>
                    <EmptyState title="Chưa có tài liệu liên quan" />
                </section>
            )}
        </div>
    );
}
export default function PublicDocumentDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const query = usePublicDocumentQuery(slug);
    const file = usePublicDocumentFileQuery(slug);
    const download = usePublicDocumentDownloadMutation();
    async function downloadDocument() {
        if (!slug || download.isPending) return;
        try {
            const url = await download.mutateAsync(slug);
            window.location.assign(url);
        } catch {
            /* The mutation exposes the error to the user. */
        }
    }
    if (query.isPending)
        return (
            <div role="status" className="space-y-4 p-4 md:p-8">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-[600px] w-full" />
            </div>
        );
    if (query.isError && getApiErrorStatus(query.error) !== 404)
        return (
            <div role="alert" className="p-8 text-neg">
                Không tải được tài liệu.{' '}
                <button
                    type="button"
                    onClick={() => void query.refetch()}
                    className="underline"
                >
                    Thử lại
                </button>
            </div>
        );
    if (!query.data)
        return (
            <EmptyState
                icon={<FileText />}
                title="Không tìm thấy tài liệu"
                description="Tài liệu có thể đã được gỡ khỏi thư viện công khai."
                action={
                    <Link
                        to="/documents"
                        className="text-accent-ink hover:underline"
                    >
                        Quay lại thư viện
                    </Link>
                }
            />
        );
    const document = query.data;
    const info = (
        <Info
            document={document}
            onDownload={() => void downloadDocument()}
            isDownloading={download.isPending}
            isError={download.isError}
        />
    );
    return (
        <PageWithAside width="desktop" aside={info}>
            <div className="space-y-4">
                <nav aria-label="Đường dẫn" className="text-label text-muted">
                    <Link
                        className="text-accent-ink hover:underline"
                        to="/documents"
                    >
                        Thư viện tài liệu
                    </Link>{' '}
                    / <span>{document.title}</span>
                </nav>
                <div className="xl:hidden">{info}</div>
                <section
                    aria-label="Xem trước tài liệu"
                    className="overflow-hidden rounded-xl border border-card bg-surface shadow-e1"
                >
                    <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-label text-muted">
                        <FileText size={16} aria-hidden="true" />
                        <span className="truncate">{document.fileName}</span>
                    </div>
                    <div className="h-[min(80vh,900px)] min-h-[420px] bg-sunken p-4 md:p-7">
                        {file.isPending ? (
                            <Skeleton className="h-full w-full" />
                        ) : file.isError || !file.data ? (
                            <div
                                role="alert"
                                className="grid h-full place-items-center text-center text-muted"
                            >
                                <div>
                                    <p>Không tải được nội dung xem trước.</p>
                                    <Button
                                        variant="secondary"
                                        className="mt-3"
                                        onClick={() => void file.refetch()}
                                    >
                                        Thử lại
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <DocumentFileViewer
                                file={file.data}
                                fileName={document.fileName}
                            />
                        )}
                    </div>
                </section>
            </div>
        </PageWithAside>
    );
}
