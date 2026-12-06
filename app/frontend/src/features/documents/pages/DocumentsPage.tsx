import {
    LayoutGrid,
    List,
    Search,
    SlidersHorizontal,
    Upload,
    User,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Chip } from '@/components/common/Chip';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/common/Input';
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

const SEARCH_DEBOUNCE_MS = 300;

export default function DocumentsPage() {
    const [params, setParams] = useSearchParams();
    const filter = parseDocumentFilterParams(params);
    const [showFilters, setShowFilters] = useState(false);
    const [showAllCollections, setShowAllCollections] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState(filter.search);
    const fileType = params.get('type') ?? '';
    const sort = params.get('sort') ?? 'newest';
    const view = params.get('view') === 'list' ? 'list' : 'grid';

    useEffect(() => {
        if (!filter.search) {
            const immediate = window.setTimeout(() => setDebouncedSearch(''), 0);
            return () => window.clearTimeout(immediate);
        }
        const timer = window.setTimeout(
            () => setDebouncedSearch(filter.search),
            SEARCH_DEBOUNCE_MS
        );
        return () => window.clearTimeout(timer);
    }, [filter.search]);

    const effectiveSearch = filter.search ? debouncedSearch : '';
    const collections = usePublicCollectionsQuery();
    const tags = usePublicTagsQuery();
    const documents = usePublicDocumentsQuery({
        query: effectiveSearch || undefined,
        collectionSlug:
            filter.collectionSlugs.length === 1
                ? filter.collectionSlugs[0]
                : undefined,
        tagSlug: filter.tagSlugs.length === 1 ? filter.tagSlugs[0] : undefined,
        limit: 100,
        sort: sort === 'downloads' || sort === 'name' ? sort : 'newest',
    });
    function update(next: DocumentFilterValue) {
        const nextParams = toDocumentFilterParams(next);
        if (fileType) nextParams.set('type', fileType);
        if (sort !== 'newest') nextParams.set('sort', sort);
        if (view === 'list') nextParams.set('view', 'list');
        setParams(nextParams, { replace: true });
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
        );
    function setOption(key: string, value: string) {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
    }
    const collectionItems = collections.data?.items ?? [];
    const tagItems = tags.data?.items ?? [];
    const topTagSlugs = tagItems.slice(0, 3).map((tag) => tag.slug);
    const visibleTagSlugs = [
        ...topTagSlugs,
        ...filter.tagSlugs.filter((slug) => !topTagSlugs.includes(slug)),
    ];
    const hiddenTagCount = Math.max(0, tagItems.length - topTagSlugs.length);
    const collectionNameBySlug = new Map(
        collectionItems.map((item) => [item.slug, item.name])
    );
    const isAll =
        filter.collectionSlugs.length === 0 &&
        filter.tagSlugs.length === 0 &&
        !fileType;
    const isFiltering = !isAll || Boolean(filter.search.trim());
    const hasHiddenFilter = filter.collectionSlugs.length > 0;

    function toggleTag(slug: string) {
        update({
            ...filter,
            tagSlugs: filter.tagSlugs.includes(slug)
                ? filter.tagSlugs.filter((item) => item !== slug)
                : [...filter.tagSlugs, slug],
        });
    }

    function removeCollection(slug: string) {
        update({
            ...filter,
            collectionSlugs: filter.collectionSlugs.filter(
                (item) => item !== slug
            ),
        });
    }

    function openMobileSearch() {
        setShowFilters(true);
        window.requestAnimationFrame(() => {
            const input = document.getElementById('document-filter-search');
            input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            input?.focus();
        });
    }

    const viewButton =
        'grid h-8 w-9 place-items-center text-muted transition-colors hover:text-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-pressed:bg-accent aria-pressed:text-on-accent';

    return (
        <>
            <header className="flex h-14 items-center gap-2 border-b border-line bg-surface px-4 md:hidden">
                <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold text-strong">
                    Thư viện
                </h1>
                <button
                    type="button"
                    aria-label="Tìm kiếm tài liệu"
                    onClick={openMobileSearch}
                    className="grid size-8 place-items-center rounded-full border border-line text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                >
                    <Search size={16} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <Link
                    to="/documents/upload"
                    aria-label="Tải tài liệu lên"
                    className={buttonVariants({
                        size: 'sm',
                        className: 'w-8 px-0',
                    })}
                >
                    <Upload size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
                <Link
                    to="/settings"
                    aria-label="Hồ sơ & cài đặt"
                    className="grid size-8 place-items-center rounded-full border border-line text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                >
                    <User size={16} strokeWidth={1.6} aria-hidden="true" />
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
                            ) : isFiltering ? (
                                `${results.length} tài liệu phù hợp`
                            ) : (
                                `${results.length} tài liệu đã được kiểm duyệt`
                            )}
                        </span>
                    </div>
                    <div className="w-[260px]">
                        <Input
                            type="search"
                            aria-label="Tìm theo tên tài liệu"
                            placeholder="Tìm theo tên tài liệu…"
                            value={filter.search}
                            maxLength={100}
                            startIcon={
                                <Search
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            }
                            onChange={(event) =>
                                update({
                                    ...filter,
                                    search: event.target.value,
                                })
                            }
                        />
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
                        collectionItems
                            .slice(0, showAllCollections ? undefined : 5)
                            .map((collection) => (
                                <CollectionCard
                                    key={collection.id}
                                    collection={collection}
                                />
                            ))
                    )}
                </div>
                {collectionItems.length > 5 && (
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
                            setParams(next, { replace: true });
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
                    {filter.collectionSlugs.map((slug) => (
                        <Chip
                            key={`col-${slug}`}
                            selected
                            onClick={() => removeCollection(slug)}
                        >
                            {collectionNameBySlug.get(slug) ?? slug}
                            <X size={12} strokeWidth={1.8} aria-hidden="true" />
                        </Chip>
                    ))}
                    {visibleTagSlugs.map((slug) => (
                        <Chip
                            key={slug}
                            selected={filter.tagSlugs.includes(slug)}
                            onClick={() => toggleTag(slug)}
                        >
                            #{slug}
                        </Chip>
                    ))}
                    <Chip
                        selected={showFilters || hasHiddenFilter}
                        aria-expanded={showFilters}
                        aria-label={
                            hiddenTagCount > 0
                                ? `Thêm ${hiddenTagCount} bộ lọc`
                                : 'Mở bộ lọc nâng cao'
                        }
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        {hiddenTagCount > 0 ? (
                            `+${hiddenTagCount}`
                        ) : (
                            <>
                                <SlidersHorizontal
                                    size={12}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                Bộ lọc
                            </>
                        )}
                    </Chip>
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
                                { value: 'downloads', label: 'Tải nhiều' },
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
