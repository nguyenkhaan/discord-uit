import {
    AlertTriangle,
    ArrowLeft,
    FileText,
    FolderOpen,
    Hash,
    Library,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { Skeleton } from '@/components/common/Skeleton';
import { usePublicDocumentsQuery } from '@/features/documents/document.hooks';
import {
    usePublicCollectionQuery,
    usePublicTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';

export default function CollectionDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const collectionQuery = usePublicCollectionQuery(slug);
    const tagsQuery = usePublicTagsQuery();
    const documentsQuery = usePublicDocumentsQuery({
        collectionSlug: slug,
        limit: 100,
    });
    const collection = collectionQuery.data;

    if (collectionQuery.isLoading) {
        return (
            <div className="space-y-6 p-4 sm:p-6">
                <Link
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand"
                    to="/documents"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Quay lại thư viện
                </Link>
                <CollectionDetailSkeleton />
            </div>
        );
    }

    if (collectionQuery.isError || tagsQuery.isError || documentsQuery.isError) {
        return (
            <div
                aria-live="assertive"
                className="p-12 text-center"
                role="alert"
            >
                <AlertTriangle
                    aria-hidden="true"
                    className="mx-auto size-10 text-feedback-danger"
                />
                <h1 className="mt-4 text-2xl font-bold text-heading">
                    Không tải được collection
                </h1>
                <p className="mt-2 text-sm text-foreground-secondary">
                    Vui lòng thử lại sau.
                </p>
            </div>
        );
    }

    if (!collection) {
        return (
            <div className="rounded-2xl border border-dashed border-line-brand bg-surface p-12 text-center">
                <FolderOpen
                    aria-hidden="true"
                    className="mx-auto size-10 text-placeholder"
                />
                <h1 className="mt-4 text-2xl font-bold text-heading">
                    Không tìm thấy collection
                </h1>
                <p className="mt-2 text-sm text-foreground-secondary">
                    Collection này có thể đã được đổi slug hoặc chưa được công
                    bố.
                </p>
                <Link
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-brand bg-surface px-3 text-sm font-bold text-brand transition-colors hover:bg-brand-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                    to="/documents"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Quay lại thư viện
                </Link>
            </div>
        );
    }

    const tags = (tagsQuery.data?.items ?? []).filter((tag) =>
        collection.tagSlugs.includes(tag.slug)
    );

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <Link
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-active focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                to="/documents"
            >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Quay lại thư viện
            </Link>

            <header className="rounded-2xl border border-line-subtle bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-subtle text-brand">
                        <FolderOpen aria-hidden="true" className="size-7" />
                    </span>
                    <div className="min-w-0">
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-heading">
                            {collection.name}
                        </h1>
                        <code className="mt-3 inline-block rounded-md bg-surface-subtle px-2.5 py-1 text-xs text-brand">
                            {collection.slug}
                        </code>
                        <p className="mt-4 max-w-3xl text-base leading-7 text-foreground-secondary">
                            {collection.description}
                        </p>
                    </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                    {collection.keywords.map((keyword) => (
                        <span
                            className="rounded-full bg-surface-subtle px-3 py-1.5 text-sm text-foreground-secondary"
                            key={keyword}
                        >
                            {keyword}
                        </span>
                    ))}
                </div>
            </header>

            <section className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                <div className="rounded-2xl border border-line-subtle bg-surface p-6 shadow-soft">
                    <div className="flex items-start gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-brand-subtle text-brand">
                            <Library aria-hidden="true" className="size-5" />
                        </span>
                        <div>
                            <h2 className="font-bold text-heading">
                                Tài liệu trong thư mục
                            </h2>
                            <p className="mt-1 text-sm text-muted">
                                {collection.documentCount} tài liệu đã được phân
                                loại.
                            </p>
                        </div>
                    </div>
                    {documentsQuery.isLoading ? (
                        <div className="mt-6 space-y-3">
                            {[0, 1, 2].map((item) => <Skeleton className="h-20 rounded-xl" key={item} />)}
                        </div>
                    ) : documentsQuery.data?.length ? (
                        <ul className="mt-6 space-y-3">
                            {documentsQuery.data.map((document) => (
                                <li key={document.documentId}>
                                    <Link
                                        className="flex items-start gap-3 rounded-xl border border-line-subtle p-4 transition-colors hover:border-line-brand-hover hover:bg-surface-subtle"
                                        to={`/documents/${document.slug}`}
                                    >
                                        <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                                        <span className="min-w-0">
                                            <span className="block font-semibold text-heading">{document.title}</span>
                                            <span className="mt-1 line-clamp-2 block text-sm text-foreground-secondary">
                                                {document.description || document.fileName}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-6 rounded-xl border border-dashed border-line-brand bg-page p-6 text-center">
                            <p className="text-sm font-medium text-foreground">
                                Collection này chưa có tài liệu công khai.
                            </p>
                        </div>
                    )}
                </div>

                <aside className="rounded-2xl border border-line-subtle bg-surface p-6 shadow-soft">
                    <h2 className="font-bold text-heading">Tags liên quan</h2>
                    {tagsQuery.isLoading ? (
                        <div
                            aria-label="Đang tải tags liên quan"
                            className="mt-4 space-y-2"
                            role="status"
                        >
                            <Skeleton className="h-10 w-full rounded-lg" />
                            <Skeleton className="h-10 w-4/5 rounded-lg" />
                            <Skeleton className="h-10 w-3/5 rounded-lg" />
                        </div>
                    ) : (
                        <div className="mt-4 space-y-2">
                            {tags.map((tag) => (
                                <div
                                    className="flex items-center gap-2 rounded-lg bg-surface-subtle px-3 py-2.5"
                                    key={tag.id}
                                >
                                    <Hash
                                        aria-hidden="true"
                                        className="size-4 text-brand"
                                    />
                                    <span className="text-sm text-foreground-secondary">
                                        {tag.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </aside>
            </section>
        </div>
    );
}

function CollectionDetailSkeleton() {
    return (
        <div
            aria-label="Đang tải collection"
            className="space-y-6"
            role="status"
        >
            <section className="rounded-2xl bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex items-start gap-5">
                    <Skeleton className="size-14 shrink-0 rounded-2xl" />
                    <div className="min-w-0 flex-1 space-y-3">
                        <Skeleton className="h-9 w-64 max-w-full" />
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-5 w-full max-w-2xl" />
                    </div>
                </div>
                <div className="mt-6 flex gap-2">
                    <Skeleton className="h-8 w-24 rounded-full" />
                    <Skeleton className="h-8 w-28 rounded-full" />
                    <Skeleton className="h-8 w-20 rounded-full" />
                </div>
            </section>
            <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                <Skeleton className="h-64 w-full rounded-2xl" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        </div>
    );
}
