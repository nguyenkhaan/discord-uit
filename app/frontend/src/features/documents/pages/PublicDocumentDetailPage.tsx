import {
    ChevronRight,
    Download,
    FileText,
    Flag,
    Maximize,
    Minimize,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { ShareToServerButton } from '@/features/chat/components/ShareToServerButton';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import {
    documentFileType,
    formatFileSize,
} from '@/features/documents/document.format';
import {
    usePublicDocumentDownloadMutation,
    usePublicDocumentFileQuery,
    usePublicDocumentQuery,
    usePublicDocumentsQuery,
} from '@/features/documents/document.hooks';
import type { PublicDocument } from '@/features/documents/document.type';
import { PdfPageViewer } from '@/features/documents/components/PdfPageViewer';
import { ReportDialog } from '@/features/report/components/ReportDialog';
import { usePublicCollectionQuery } from '@/features/taxonomy/taxonomy.hooks';
import { getApiErrorStatus } from '@/lib/api-error';

function RelatedDocuments({
    collectionSlug,
    collectionName,
    currentId,
}: {
    collectionSlug: string;
    collectionName: string;
    currentId: string;
}) {
    const query = usePublicDocumentsQuery({ collectionSlug, limit: 4 });
    const items = (query.data ?? [])
        .filter((item) => item.documentId !== currentId)
        .slice(0, 3);
    return (
        <section aria-labelledby="related-documents">
            <h2
                id="related-documents"
                className="mb-3 text-section font-semibold text-strong"
            >
                Tài liệu liên quan
            </h2>
            {query.isPending ? (
                <div className="flex flex-col gap-3">
                    {[0, 1, 2].map((key) => (
                        <div key={key} className="flex items-center gap-3">
                            <Skeleton className="h-16 w-12" />
                            <Skeleton className="h-4 flex-1" />
                        </div>
                    ))}
                </div>
            ) : query.isError ? (
                <p className="text-caption text-neg">
                    Không thể tải tài liệu liên quan.
                </p>
            ) : items.length === 0 ? (
                <EmptyState title="Chưa có tài liệu liên quan" />
            ) : (
                <ul>
                    {items.map((item) => (
                        <li key={item.documentId}>
                            <Link
                                to={`/documents/${item.slug}`}
                                className="flex items-center gap-3 rounded-lg py-1.5 focus-visible:outline-2 focus-visible:outline-accent"
                            >
                                <DocumentThumb
                                    fileName={item.fileName}
                                    title={item.title}
                                    label=""
                                    className="w-12 shrink-0"
                                />
                                <span className="flex min-w-0 flex-col">
                                    <span className="line-clamp-2 text-caption font-medium text-strong hover:text-accent-ink">
                                        {item.title}
                                    </span>
                                    <span className="text-caption text-faint">
                                        {[
                                            collectionName,
                                            documentFileType(item.fileName),
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

function Info({
    document,
    collectionName,
    onDownload,
    isDownloading,
    isError,
}: {
    document: PublicDocument;
    collectionName: string;
    onDownload: () => void;
    isDownloading: boolean;
    isError: boolean;
}) {
    const [reportOpen, setReportOpen] = useState(false);
    const type = documentFileType(document.fileName) || 'TỆP';
    const rows = [
        { label: 'Bộ sưu tập', value: collectionName || 'Chưa phân loại' },
        { label: 'Loại tệp', value: type },
        { label: 'Kích thước', value: formatFileSize(document.sizeBytes) },
        ...(document.pageCount != null ? [{ label: 'Số trang', value: String(document.pageCount) }] : []),
        { label: 'Lượt tải', value: String(document.downloadCount) },
        { label: 'Người chia sẻ', value: document.uploaderName || 'Không xác định' },
    ];
    return (
        <>
            <div className="flex flex-col gap-2.5">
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
                        {dateFormatter.format(new Date(document.publishedAt))}
                    </p>
                )}
            </div>
            <div className="flex flex-col gap-2">
                <Button
                    size="lg"
                    fullWidth
                    disabled={isDownloading}
                    onClick={onDownload}
                >
                    <Download aria-hidden="true" size={16} strokeWidth={1.6} />
                    {isDownloading ? 'Đang chuẩn bị…' : 'Tải tài liệu'}
                </Button>
                {isError && (
                    <p role="alert" className="text-label text-neg">
                        Không thể tải tài liệu. Vui lòng thử lại.
                    </p>
                )}
                <div className="flex gap-2">
                    <ShareToServerButton
                        contentId={document.documentId}
                        contentType="DOCUMENT"
                        title={document.title}
                        className="flex-1"
                    />
                    <Button
                        size="icon"
                        variant="secondary"
                        onClick={() => setReportOpen(true)}
                        aria-label="Báo cáo"
                        title="Báo cáo tài liệu"
                    >
                        <Flag size={16} strokeWidth={1.6} aria-hidden="true" />
                    </Button>
                </div>
                <ReportDialog
                    isOpen={reportOpen}
                    targetType="DOCUMENT"
                    targetId={document.documentId}
                    targetLabel={document.title}
                    onClose={() => setReportOpen(false)}
                />
            </div>
            <div className="flex flex-col">
                <dl>
                    {rows.map(({ label, value }) => (
                        <div
                            key={label}
                            className="flex gap-4 border-b border-rule py-[9px] text-label"
                        >
                            <dt className="flex-1 text-faint">{label}</dt>
                            <dd className="text-right text-strong tabular-nums">
                                {value}
                            </dd>
                        </div>
                    ))}
                </dl>
                {document.tagSlugs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2.5">
                        {document.tagSlugs.map((tag) => (
                            <Link
                                key={tag}
                                to={`/documents?tag=${encodeURIComponent(tag)}`}
                                className="inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-caption text-muted transition-colors hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                            >
                                #{tag}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
            {document.collectionSlugs[0] ? (
                <RelatedDocuments
                    collectionSlug={document.collectionSlugs[0]}
                    collectionName={collectionName}
                    currentId={document.documentId}
                />
            ) : (
                <section>
                    <h2 className="mb-3 text-section font-semibold text-strong">
                        Tài liệu liên quan
                    </h2>
                    <EmptyState title="Chưa có tài liệu liên quan" />
                </section>
            )}
        </>
    );
}
export default function PublicDocumentDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const query = usePublicDocumentQuery(slug);
    const file = usePublicDocumentFileQuery(slug);
    const download = usePublicDocumentDownloadMutation();
    const collection = usePublicCollectionQuery(query.data?.collectionSlugs[0]);
    const viewerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onChange = () =>
            setIsFullscreen(
                window.document.fullscreenElement === viewerRef.current
            );
        window.document.addEventListener('fullscreenchange', onChange);
        return () =>
            window.document.removeEventListener('fullscreenchange', onChange);
    }, []);

    function toggleFullscreen() {
        if (typeof window === 'undefined') return;
        if (window.document.fullscreenElement) {
            void window.document.exitFullscreen?.();
        } else {
            void viewerRef.current?.requestFullscreen?.();
        }
    }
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
    const collectionSlug = document.collectionSlugs[0];
    const collectionName = collection.data?.name ?? collectionSlug ?? '';
    const info = (
        <Info
            document={document}
            collectionName={collectionName}
            onDownload={() => void downloadDocument()}
            isDownloading={download.isPending}
            isError={download.isError}
        />
    );
    return (
        <PageWithAside width="desktop" flush asideWidth="lg" aside={info}>
            <div className="flex flex-col gap-5 p-4 md:p-6 xl:hidden">
                {info}
            </div>
            <section
                aria-label="Xem trước tài liệu"
                ref={viewerRef}
                className="flex h-[calc(100dvh-4rem)] min-h-[480px] flex-col bg-surface"
            >
                <div className="flex h-[52px] shrink-0 items-center gap-2 border-b border-line px-5">
                    <nav
                        aria-label="Đường dẫn"
                        className="flex min-w-0 items-center gap-1.5 text-label text-faint"
                    >
                        <Link
                            to="/documents"
                            className="hover:text-strong hover:underline"
                        >
                            Tài liệu
                        </Link>
                        <ChevronRight
                            size={14}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        {collectionSlug ? (
                            <Link
                                to={`/documents/collections/${collectionSlug}`}
                                className="truncate hover:text-strong hover:underline"
                            >
                                {collectionName}
                            </Link>
                        ) : (
                            <span className="truncate">{document.title}</span>
                        )}
                    </nav>
                    <span className="ml-auto truncate text-caption text-faint">
                        {document.fileName}
                    </span>
                    <Button
                        size="icon"
                        variant="secondary"
                        aria-label={
                            isFullscreen
                                ? 'Thoát toàn màn hình'
                                : 'Xem toàn màn hình'
                        }
                        aria-pressed={isFullscreen}
                        onClick={toggleFullscreen}
                        className="h-7 w-7"
                    >
                        {isFullscreen ? (
                            <Minimize
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                        ) : (
                            <Maximize
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                        )}
                    </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-auto bg-sunken p-4 md:p-7">
                    {file.isPending ? (
                        <Skeleton className="mx-auto h-full w-full max-w-[540px]" />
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
                    ) : document.fileName.toLowerCase().endsWith('.pdf') ? (
                        <PdfPageViewer file={file.data} />
                    ) : (
                        <DocumentFileViewer
                            file={file.data}
                            fileName={document.fileName}
                        />
                    )}
                </div>
            </section>
        </PageWithAside>
    );
}
