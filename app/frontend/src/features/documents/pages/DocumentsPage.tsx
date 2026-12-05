import { LayoutGrid, List, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Chip } from '@/components/common/Chip';
import { EmptyState } from '@/components/common/EmptyState';
import { Notice } from '@/components/common/Notice';
import { SelectBox } from '@/components/common/SelectBox';
import { Skeleton } from '@/components/common/Skeleton';
import { CollectionCard } from '@/features/documents/components/CollectionCard';
import { DocumentCard } from '@/features/documents/components/DocumentCard';
import { DocumentFilter } from '@/features/documents/components/DocumentFilter';
import { DocumentListItem } from '@/features/documents/components/DocumentListItem';
import {
    parseDocumentFilterParams,
    toDocumentFilterParams,
    type DocumentFilterValue,
} from '@/features/documents/document-filter.utils';
import { usePublicDocumentsQuery } from '@/features/documents/document.hooks';
import {
    usePublicCollectionsQuery,
    usePublicTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';
export default function DocumentsPage() {
    const [params, setParams] = useSearchParams();
    const filter = parseDocumentFilterParams(params);
    const [showFilters, setShowFilters] = useState(false);
    const [showAllCollections, setShowAllCollections] = useState(false);
    const fileType = params.get('type') ?? '';
    const sort = params.get('sort') ?? 'newest';
    const view = params.get('view') === 'list' ? 'list' : 'grid';
    const collections = usePublicCollectionsQuery();
    const tags = usePublicTagsQuery();
    const documents = usePublicDocumentsQuery({
        query: filter.search || undefined,
        collectionSlug:
            filter.collectionSlugs.length === 1
                ? filter.collectionSlugs[0]
                : undefined,
        tagSlug: filter.tagSlugs.length === 1 ? filter.tagSlugs[0] : undefined,
        limit: 100,
    });
    function update(next: DocumentFilterValue) {
        const nextParams = toDocumentFilterParams(next);
        if (fileType) nextParams.set('type', fileType);
        if (sort !== 'newest') nextParams.set('sort', sort);
        if (view === 'list') nextParams.set('view', 'list');
        setParams(nextParams);
    }
    const results = (documents.data ?? [])
        .filter(
            (doc) =>
                (filter.collectionSlugs.length === 0 ||
                    filter.collectionSlugs.some((slug) =>
                        doc.collectionSlugs.includes(slug)
                    )) &&
                (filter.tagSlugs.length === 0 ||
                    filter.tagSlugs.some((slug) =>
                        doc.tagSlugs.includes(slug)
                    )) &&
                (!fileType ||
                    doc.fileName.toLowerCase().endsWith(`.${fileType}`))
        )
        .slice()
        .sort((a, b) =>
            sort === 'name'
                ? a.title.localeCompare(b.title, 'vi')
                : (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')
        );
    function setOption(key: string, value: string) {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next);
    }
    const tagItems = tags.data?.items ?? [];
    const visibleTags = tagItems.slice(0, 3);
    const hiddenTagCount = Math.max(0, tagItems.length - visibleTags.length);
    const isAll =
        filter.collectionSlugs.length === 0 &&
        filter.tagSlugs.length === 0 &&
        !fileType;

    function toggleTag(slug: string) {
        update({
            ...filter,
            tagSlugs: filter.tagSlugs.includes(slug)
                ? filter.tagSlugs.filter((item) => item !== slug)
                : [...filter.tagSlugs, slug],
        });
    }

    const viewButton =
        'grid h-8 w-9 place-items-center text-muted transition-colors hover:text-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-pressed:bg-accent aria-pressed:text-on-accent';

    return (
        <>
            <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
                <h1 className="text-[17px] font-semibold text-strong">
                    Thư viện
                </h1>
                <Link
                    to="/documents/upload"
                    aria-label="Tải tài liệu lên"
                    className={buttonVariants({
                        size: 'sm',
                        className: 'w-7 px-0',
                    })}
                >
                    <Upload size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
            </header>
            <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-3 py-3 md:px-8 md:py-6">
                <div className="hidden items-center gap-4 md:flex">
                    <div className="flex min-w-0 flex-1 flex-col">
                        <h1 className="text-title text-strong">
                            Thư viện tài liệu
                        </h1>
                        <span className="text-caption text-muted">
                            {documents.isPending ? (
                                <Skeleton className="mt-1 h-3 w-40" />
                            ) : (
                                `${(documents.data ?? []).length} tài liệu đã được kiểm duyệt`
                            )}
                        </span>
                    </div>
                    <Link to="/documents/upload" className={buttonVariants()}>
                        <Upload
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        Tải tài liệu lên
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
                    {collections.isPending ? (
                        Array.from({ length: 5 }, (_, i) => (
                            <Skeleton
                                key={i}
                                className="h-[138px] rounded-xl"
                            />
                        ))
                    ) : collections.isError ? (
                        <Notice tone="neg" className="col-span-full">
                            Không thể tải bộ sưu tập.
                        </Notice>
                    ) : (
                        (collections.data?.items ?? [])
                            .slice(0, showAllCollections ? undefined : 5)
                            .map((collection) => (
                                <CollectionCard
                                    key={collection.id}
                                    collection={collection}
                                />
                            ))
                    )}
                </div>
                {(collections.data?.items.length ?? 0) > 5 && (
                    <button
                        type="button"
                        onClick={() =>
                            setShowAllCollections(!showAllCollections)
                        }
                        className="-mt-2 self-start text-label text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        {showAllCollections
                            ? 'Thu gọn'
                            : 'Xem tất cả bộ sưu tập'}
                    </button>
                )}
                {filter.search && (
                    <p
                        aria-live="polite"
                        className="flex items-center gap-2 text-label text-muted"
                    >
                        Kết quả cho “
                        <span className="text-strong">{filter.search}</span>”
                        <button
                            type="button"
                            aria-label="Xoá từ khoá tìm kiếm"
                            onClick={() => update({ ...filter, search: '' })}
                            className="grid size-6 place-items-center rounded-full text-faint hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                        >
                            <X size={14} strokeWidth={1.6} aria-hidden="true" />
                        </button>
                    </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <Chip
                        selected={isAll}
                        onClick={() => {
                            const next = toDocumentFilterParams({
                                ...filter,
                                collectionSlugs: [],
                                tagSlugs: [],
                            });
                            if (sort !== 'newest') next.set('sort', sort);
                            if (view === 'list') next.set('view', 'list');
                            setParams(next);
                        }}
                    >
                        Tất cả
                    </Chip>
                    {['pdf', 'docx'].map((type) => (
                        <Chip
                            key={type}
                            selected={fileType === type}
                            onClick={() =>
                                setOption('type', fileType === type ? '' : type)
                            }
                        >
                            {type.toUpperCase()}
                        </Chip>
                    ))}
                    <span
                        aria-hidden="true"
                        className="mx-1 h-5 w-px bg-line"
                    />
                    {visibleTags.map((tag) => (
                        <Chip
                            key={tag.slug}
                            selected={filter.tagSlugs.includes(tag.slug)}
                            onClick={() => toggleTag(tag.slug)}
                        >
                            #{tag.slug}
                        </Chip>
                    ))}
                    {hiddenTagCount > 0 && (
                        <Chip
                            selected={showFilters}
                            aria-expanded={showFilters}
                            aria-label={`Thêm ${hiddenTagCount} bộ lọc`}
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            +{hiddenTagCount}
                        </Chip>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                        <SelectBox
                            aria-label="Sắp xếp tài liệu"
                            className="w-36"
                            value={sort}
                            onChange={(value) =>
                                setOption(
                                    'sort',
                                    !value || value === 'newest' ? '' : value
                                )
                            }
                            options={[
                                { value: 'newest', label: 'Mới nhất' },
                                { value: 'name', label: 'Tên A–Z' },
                            ]}
                        />
                        <div
                            role="group"
                            aria-label="Kiểu hiển thị"
                            className="flex overflow-hidden rounded-lg border border-control bg-surface"
                        >
                            <button
                                type="button"
                                aria-label="Dạng lưới"
                                aria-pressed={view === 'grid'}
                                onClick={() => setOption('view', '')}
                                className={viewButton}
                            >
                                <LayoutGrid
                                    size={15}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            </button>
                            <button
                                type="button"
                                aria-label="Dạng danh sách"
                                aria-pressed={view === 'list'}
                                onClick={() => setOption('view', 'list')}
                                className={viewButton}
                            >
                                <List
                                    size={15}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </div>
                </div>
                {showFilters && (
                    <DocumentFilter
                        collections={collections.data?.items ?? []}
                        tags={tagItems}
                        isCollectionsLoading={collections.isPending}
                        isTagsLoading={tags.isPending}
                        value={filter}
                        onChange={update}
                    />
                )}
                {documents.isPending ? (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 xl:grid-cols-6 xl:gap-x-5 xl:gap-y-6">
                        {Array.from({ length: 6 }, (_, i) => (
                            <div key={i} className="flex flex-col gap-2">
                                <Skeleton className="aspect-[3/4] rounded-lg" />
                                <Skeleton className="h-4 w-4/5" />
                            </div>
                        ))}
                    </div>
                ) : documents.isError ? (
                    <Notice tone="neg" className="items-center justify-between">
                        <span>Không thể tải tài liệu.</span>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void documents.refetch()}
                        >
                            Thử lại
                        </Button>
                    </Notice>
                ) : results.length === 0 ? (
                    <EmptyState title="Không có tài liệu phù hợp" />
                ) : view === 'list' ? (
                    <div className="flex flex-col">
                        {results.map((document) => (
                            <DocumentListItem
                                key={document.documentId}
                                document={document}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 xl:grid-cols-6 xl:gap-x-5 xl:gap-y-6">
                        {results.map((document) => (
                            <DocumentCard
                                key={document.documentId}
                                document={document}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
