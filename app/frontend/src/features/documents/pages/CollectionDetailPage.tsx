import { ChevronRight, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Chip } from '@/components/common/Chip';
import { EmptyState } from '@/components/common/EmptyState';
import { Notice } from '@/components/common/Notice';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { DocumentCard } from '@/features/documents/components/DocumentCard';
import { usePublicDocumentsQuery } from '@/features/documents/document.hooks';
import {
    usePublicCollectionQuery,
    usePublicTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';
import { getApiErrorStatus } from '@/lib/api-error';

/** Tag đánh dấu tài liệu có đáp án (thiết kế: "Đề có đáp án được gắn tag #co-dap-an"). */
const ANSWERED_TAG = 'co-dap-an';
export default function CollectionDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const collection = usePublicCollectionQuery(slug);
    const tags = usePublicTagsQuery();
    const documents = usePublicDocumentsQuery({
        collectionSlug: slug,
        limit: 100,
    });
    const breadcrumb = (
        <nav
            aria-label="Đường dẫn"
            className="flex items-center gap-1.5 text-label text-muted"
        >
            <Link to="/documents" className="text-accent-ink hover:underline">
                Thư viện tài liệu
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="truncate">
                {collection.data?.name ?? 'Bộ sưu tập'}
            </span>
        </nav>
    );
    if (collection.isLoading)
        return (
            <div className="space-y-5 p-4 md:p-8">
                {breadcrumb}
                <Skeleton className="h-[200px] w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <Skeleton key={i} className="aspect-[3/4] rounded-lg" />
                    ))}
                </div>
            </div>
        );
    if (
        (collection.isError && getApiErrorStatus(collection.error) === 404) ||
        (!collection.isLoading && !collection.isError && !collection.data)
    )
        return (
            <div className="p-4 md:p-8">
                {breadcrumb}
                <EmptyState
                    icon={<FolderOpen />}
                    title="Không tìm thấy bộ sưu tập"
                    description="Bộ sưu tập này không tồn tại hoặc chưa được công bố."
                    action={
                        <Link
                            to="/documents"
                            className="text-accent-ink hover:underline"
                        >
                            Quay lại thư viện
                        </Link>
                    }
                />
            </div>
        );
    if (collection.isError || !collection.data)
        return (
            <div role="alert" className="p-8 text-neg">
                Không tải được bộ sưu tập.{' '}
                <button
                    type="button"
                    onClick={() => void collection.refetch()}
                    className="underline"
                >
                    Thử lại
                </button>
            </div>
        );
    const item = collection.data;
    const related = (tags.data?.items ?? []).filter((tag) =>
        item.tagSlugs.includes(tag.slug)
    );
    const allDocuments = documents.data ?? [];
    const filtered = allDocuments.filter(
        (doc) => !selectedTag || doc.tagSlugs.includes(selectedTag)
    );
    const answeredCount = allDocuments.filter((doc) =>
        doc.tagSlugs.includes(ANSWERED_TAG)
    ).length;
    const stats = [
        { value: item.documentCount, label: 'tài liệu' },
        { value: answeredCount, label: 'có đáp án' },
    ];
    return (
        <div className="mx-auto max-w-[1440px]">
            <PlaceholderPic
                seed={item.slug}
                caption="Ảnh bìa bộ sưu tập · 16:3"
                className="h-[200px] w-full"
            />
            <div className="flex flex-col gap-5 px-4 pb-6 md:px-8">
                <div className="relative -mt-14 flex flex-wrap items-center gap-5 rounded-xl border border-card bg-surface px-6 py-5 shadow-e2">
                    <PlaceholderPic
                        seed={item.slug}
                        className="-mt-11 size-[88px] shrink-0 rounded-2xl border-4 border-surface"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h1 className="text-title text-strong">{item.name}</h1>
                        {item.description && (
                            <p className="text-body text-muted">
                                {item.description}
                            </p>
                        )}
                    </div>
                    <dl className="flex gap-6">
                        {stats.map(({ value, label }) => (
                            <div
                                key={label}
                                className="flex flex-col-reverse items-center"
                            >
                                <dt className="text-caption text-faint">
                                    {label}
                                </dt>
                                <dd className="text-[22px] leading-tight font-bold text-strong tabular-nums">
                                    {documents.isPending && label !== 'tài liệu'
                                        ? '–'
                                        : value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {tags.isPending ? (
                        <Skeleton className="h-6 w-24" />
                    ) : tags.isError ? (
                        <p className="text-caption text-neg">
                            Không thể tải tag.
                        </p>
                    ) : (
                        related.map((tag) => (
                            <Chip
                                key={tag.id}
                                selected={selectedTag === tag.slug}
                                onClick={() =>
                                    setSelectedTag(
                                        selectedTag === tag.slug
                                            ? null
                                            : tag.slug
                                    )
                                }
                            >
                                #{tag.name}
                            </Chip>
                        ))
                    )}
                    <div
                        role="group"
                        aria-label="Sắp xếp tài liệu"
                        className="ml-auto flex gap-4"
                    >
                        <button
                            type="button"
                            aria-pressed="true"
                            className="-mb-px border-b-2 border-accent py-1.5 text-label font-semibold text-strong focus-visible:outline-2 focus-visible:outline-accent"
                        >
                            Mới nhất
                        </button>
                        <button
                            type="button"
                            aria-pressed="false"
                            disabled
                            title="Cần số lượt tải từ API (sắp có)"
                            className="-mb-px border-b-2 border-transparent py-1.5 text-label text-muted disabled:cursor-not-allowed"
                        >
                            Tải nhiều
                        </button>
                    </div>
                </div>
                {documents.isPending ? (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <Skeleton
                                key={i}
                                className="aspect-[3/4] rounded-lg"
                            />
                        ))}
                    </div>
                ) : documents.isError ? (
                    <Notice tone="neg" className="items-center justify-between">
                        <span>Không tải được tài liệu.</span>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void documents.refetch()}
                        >
                            Thử lại
                        </Button>
                    </Notice>
                ) : filtered.length === 0 ? (
                    <EmptyState title="Bộ sưu tập chưa có tài liệu phù hợp" />
                ) : (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 xl:grid-cols-6 xl:gap-x-5 xl:gap-y-6">
                        {filtered.map((doc) => (
                            <DocumentCard key={doc.documentId} document={doc} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
