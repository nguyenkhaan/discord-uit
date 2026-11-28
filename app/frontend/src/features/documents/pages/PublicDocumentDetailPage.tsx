import { AlertTriangle, ArrowLeft, Download, FileText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import {
    usePublicDocumentDownloadMutation,
    usePublicDocumentQuery,
} from '@/features/documents/document.hooks';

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
            <div className="space-y-5 p-4 sm:p-6">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (documentQuery.isError || !document) {
        return (
            <div className="p-10 text-center" role="alert">
                <AlertTriangle aria-hidden="true" className="mx-auto size-9 text-feedback-danger" />
                <h1 className="mt-4 text-2xl font-bold text-heading">Không tìm thấy tài liệu</h1>
                <p className="mt-2 text-sm text-foreground-secondary">
                    Tài liệu có thể đã được gỡ khỏi thư viện công khai.
                </p>
                <Link className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-brand" to="/documents">
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Quay lại thư viện
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand" to="/documents">
                <ArrowLeft aria-hidden="true" className="size-4" />
                Quay lại thư viện
            </Link>
            <article className="rounded-2xl border border-line-subtle bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-subtle text-brand">
                        <FileText aria-hidden="true" className="size-7" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">Tài liệu công khai</p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-heading">{document.title}</h1>
                        <p className="mt-4 whitespace-pre-wrap leading-7 text-foreground-secondary">
                            {document.description || 'Tài liệu chưa có mô tả.'}
                        </p>
                        <p className="mt-4 text-sm text-muted">
                            {document.fileName} · {(document.sizeBytes / 1024 / 1024).toFixed(1)} MB
                        </p>
                    </div>
                    <Button disabled={downloadMutation.isPending} onClick={() => void downloadDocument()}>
                        <Download aria-hidden="true" className="size-4" />
                        {downloadMutation.isPending ? 'Đang chuẩn bị...' : 'Tải tài liệu'}
                    </Button>
                </div>
                {downloadMutation.isError && (
                    <p className="mt-4 text-sm text-feedback-danger" role="alert">
                        Không thể tải tài liệu. Tài liệu có thể vừa bị gỡ khỏi thư viện.
                    </p>
                )}
                <div className="mt-7 grid gap-5 border-t border-line-subtle pt-6 sm:grid-cols-2">
                    <TaxonomyGroup label="Collections" slugs={document.collectionSlugs} />
                    <TaxonomyGroup label="Tags" slugs={document.tagSlugs} />
                </div>
            </article>
        </div>
    );
}

function TaxonomyGroup({ label, slugs }: { label: string; slugs: string[] }) {
    return (
        <section>
            <h2 className="text-sm font-semibold text-heading">{label}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
                {slugs.length > 0 ? slugs.map((slug) => (
                    <Link
                        className="rounded-full bg-surface-subtle px-3 py-1.5 text-sm text-brand hover:bg-brand-subtle"
                        key={slug}
                        to={label === 'Collections' ? `/documents/collections/${slug}` : '/documents'}
                    >
                        {slug}
                    </Link>
                )) : <span className="text-sm text-muted">Chưa phân loại</span>}
            </div>
        </section>
    );
}
