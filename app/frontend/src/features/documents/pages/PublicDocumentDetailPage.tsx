import {
    AlertTriangle,
    ArrowLeft,
    Download,
    Eye,
    FileText,
    RotateCcw,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { ShareToServerButton } from '@/features/chat/components/ShareToServerButton';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import { formatFileSize } from '@/features/documents/document.format';
import {
    usePublicDocumentDownloadMutation,
    usePublicDocumentFileQuery,
    usePublicDocumentQuery,
} from '@/features/documents/document.hooks';
import type { PublicDocument } from '@/features/documents/document.type';

const DETAIL_GRID =
    'grid items-start gap-6 xl:grid-cols-[minmax(20rem,0.75fr)_minmax(0,1.25fr)]';

function formatPublishedAt(value: string | null): string {
    if (!value) return 'Chưa rõ';
    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function MetadataRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-line-subtle py-3 last:border-b-0">
            <dt className="shrink-0 text-sm text-muted">{label}</dt>
            <dd className="min-w-0 break-all text-right text-sm font-medium text-foreground">
                {value}
            </dd>
        </div>
    );
}

function TaxonomyGroup({
    label,
    slugs,
    linkTo,
}: {
    label: string;
    slugs: string[];
    linkTo: (slug: string) => string;
}) {
    return (
        <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                {label}
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
                {slugs.length > 0 ? (
                    slugs.map((slug) => (
                        <Link
                            className="rounded-full bg-surface-subtle px-3 py-1.5 text-sm text-brand hover:bg-brand-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                            key={slug}
                            to={linkTo(slug)}
                        >
                            {slug}
                        </Link>
                    ))
                ) : (
                    <span className="text-sm text-muted">Chưa phân loại</span>
                )}
            </div>
        </section>
    );
}

function PreviewPanel({ document }: { document: PublicDocument }) {
    const fileQuery = usePublicDocumentFileQuery(document.slug);

    return (
        <section
            aria-labelledby="public-document-preview-heading"
            className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-soft xl:sticky xl:top-6"
        >
            <div className="flex items-center gap-3 border-b border-line-subtle px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-subtle text-brand">
                    <Eye aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                    <h2
                        className="font-bold text-heading"
                        id="public-document-preview-heading"
                    >
                        Xem trước
                    </h2>
                    <p className="truncate text-xs text-muted">
                        {document.fileName}
                    </p>
                </div>
            </div>
            <div className="h-[clamp(28rem,75vh,56rem)] bg-surface-subtle p-4">
                {fileQuery.isLoading ? (
                    <Skeleton className="h-full w-full rounded-xl" />
                ) : fileQuery.isError || !fileQuery.data ? (
                    <div
                        className="grid h-full place-items-center rounded-xl border border-dashed border-line-brand bg-surface p-8 text-center"
                        role="alert"
                    >
                        <div>
                            <AlertTriangle
                                aria-hidden="true"
                                className="mx-auto size-9 text-feedback-danger"
                            />
                            <p className="mt-4 text-sm text-foreground-secondary">
                                Không tải được nội dung xem trước.
                            </p>
                            <Button
                                className="mt-4"
                                onClick={() => void fileQuery.refetch()}
                                size="compact"
                                variant="secondary"
                            >
                                <RotateCcw
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Thử lại
                            </Button>
                        </div>
                    </div>
                ) : (
                    <DocumentFileViewer
                        file={fileQuery.data}
                        fileName={document.fileName}
                    />
                )}
            </div>
        </section>
    );
}

export default function PublicDocumentDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const documentQuery = usePublicDocumentQuery(slug);
    const downloadMutation = usePublicDocumentDownloadMutation();
    const document = documentQuery.data;

    async function downloadDocument() {
        if (!slug || downloadMutation.isPending) return;
        try {
            const url = await downloadMutation.mutateAsync(slug);
            window.location.assign(url);
        } catch {
            // The download token is checked against the current publication state by the backend.
        }
    }

    if (documentQuery.isLoading) {
        return (
            <div className="space-y-5 p-4 sm:p-6" role="status">
                <Skeleton className="h-6 w-32" />
                <div className={DETAIL_GRID}>
                    <div className="space-y-5">
                        <Skeleton className="h-56 w-full rounded-2xl" />
                        <Skeleton className="h-48 w-full rounded-2xl" />
                    </div>
                    <Skeleton className="h-[36rem] w-full rounded-2xl" />
                </div>
            </div>
        );
    }

    if (documentQuery.isError || !document) {
        return (
            <div className="p-10 text-center" role="alert">
                <AlertTriangle
                    aria-hidden="true"
                    className="mx-auto size-9 text-feedback-danger"
                />
                <h1 className="mt-4 text-2xl font-bold text-heading">
                    Không tìm thấy tài liệu
                </h1>
                <p className="mt-2 text-sm text-foreground-secondary">
                    Tài liệu có thể đã được gỡ khỏi thư viện công khai.
                </p>
                <Link
                    className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-brand"
                    to="/documents"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Quay lại thư viện
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Link
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-active focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                to="/documents"
            >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Quay lại thư viện
            </Link>

            <div className={DETAIL_GRID}>
                <aside className="space-y-5">
                    <article className="rounded-2xl bg-surface p-6 shadow-soft">
                        <div className="flex items-start gap-4">
                            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-subtle text-brand">
                                <FileText
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                                    Tài liệu công khai
                                </p>
                                <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-heading">
                                    {document.title}
                                </h1>
                            </div>
                        </div>
                        <p className="mt-5 whitespace-pre-wrap break-words leading-7 text-foreground-secondary">
                            {document.description || 'Tài liệu chưa có mô tả.'}
                        </p>
                        <Button
                            className="mt-6 w-full"
                            disabled={downloadMutation.isPending}
                            onClick={() => void downloadDocument()}
                        >
                            <Download aria-hidden="true" className="size-4" />
                            {downloadMutation.isPending
                                ? 'Đang chuẩn bị...'
                                : 'Tải tài liệu'}
                        </Button>
                        {downloadMutation.isError && (
                            <p
                                className="mt-3 text-sm text-feedback-danger"
                                role="alert"
                            >
                                Không thể tải tài liệu. Tài liệu có thể vừa bị
                                gỡ khỏi thư viện.
                            </p>
                        )}
                        {document.documentId && (
                            <div className="mt-3 flex justify-center">
                                <ShareToServerButton
                                    contentId={document.documentId}
                                    contentType="DOCUMENT"
                                    title={document.title}
                                />
                            </div>
                        )}
                    </article>

                    <section className="rounded-2xl bg-surface p-6 shadow-soft">
                        <h2 className="font-bold text-heading">
                            Thông tin file
                        </h2>
                        <dl className="mt-2">
                            <MetadataRow
                                label="Tên file"
                                value={document.fileName}
                            />
                            <MetadataRow
                                label="Kích thước"
                                value={formatFileSize(document.sizeBytes)}
                            />
                            <MetadataRow
                                label="Ngày công khai"
                                value={formatPublishedAt(document.publishedAt)}
                            />
                        </dl>
                    </section>

                    <section className="space-y-5 rounded-2xl bg-surface p-6 shadow-soft">
                        <h2 className="font-bold text-heading">Phân loại</h2>
                        <TaxonomyGroup
                            label="Collections"
                            linkTo={(value) => `/documents/collections/${value}`}
                            slugs={document.collectionSlugs}
                        />
                        <TaxonomyGroup
                            label="Tags"
                            linkTo={() => '/documents'}
                            slugs={document.tagSlugs}
                        />
                    </section>
                </aside>

                <PreviewPanel document={document} />
            </div>
        </div>
    );
}
