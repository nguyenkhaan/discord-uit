import { Upload } from 'lucide-react';
import { useState } from 'react';
import { DocumentFilter } from '@/features/documents/components/DocumentFilter';
import { Link, useSearchParams } from 'react-router-dom';
import { Chip } from '@/components/common/Chip';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/common/Input';
import { Skeleton } from '@/components/common/Skeleton';
import { CollectionCard } from '@/features/documents/components/CollectionCard';
import { DocumentCard } from '@/features/documents/components/DocumentCard';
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
    return (
        <>
            <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
                <h1 className="text-[17px] font-semibold text-strong">
                    Thư viện
                </h1>
                <Link
                    to="/documents/upload"
                    aria-label="Tải tài liệu lên"
                    className="grid size-8 place-items-center rounded-lg bg-accent text-on-accent"
                >
                    <Upload size={16} />
                </Link>
            </header>
            <div className="mx-auto max-w-[1200px] space-y-5 px-3 py-3 md:px-8 md:py-6">
                <div className="hidden items-center justify-between gap-4 md:flex">
                    <div>
                        <h1 className="text-title text-strong">
                            Thư viện tài liệu
                        </h1>
                    </div>
                    <Link
                        to="/documents/upload"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-label font-medium text-on-accent hover:bg-accent-hover"
                    >
                        <Upload size={16} />
                        Tải tài liệu lên
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
                    {collections.isPending ? (
                        Array.from({ length: 5 }, (_, i) => (
                            <Skeleton key={i} className="h-36 rounded-xl" />
                        ))
                    ) : collections.isError ? (
                        <p role="alert" className="text-neg">
                            Không thể tải bộ sưu tập.
                        </p>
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
                        className="text-label text-accent-ink hover:underline"
                    >
                        {showAllCollections
                            ? 'Thu gọn'
                            : 'Xem tất cả bộ sưu tập'}
                    </button>
                )}
                <label htmlFor="document-search" className="sr-only">
                    Tìm tài liệu
                </label>
                <Input
                    id="document-search"
                    type="search"
                    size="lg"
                    placeholder="Tìm tài liệu…"
                    value={filter.search}
                    onChange={(e) =>
                        update({ ...filter, search: e.target.value })
                    }
                />
                <div className="flex flex-wrap items-center gap-2">
                    <Chip
                        selected={
                            filter.collectionSlugs.length === 0 &&
                            filter.tagSlugs.length === 0 &&
                            !fileType
                        }
                        onClick={() => {
                            const next = toDocumentFilterParams({
                                ...filter,
                                collectionSlugs: [],
                                tagSlugs: [],
                            });
                            if (sort !== 'newest') next.set('sort', sort);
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
                    {(collections.data?.items ?? []).slice(0, 5).map((c) => (
                        <Chip
                            key={c.slug}
                            selected={filter.collectionSlugs.includes(c.slug)}
                            onClick={() =>
                                update({
                                    ...filter,
                                    collectionSlugs:
                                        filter.collectionSlugs.includes(c.slug)
                                            ? filter.collectionSlugs.filter(
                                                  (s) => s !== c.slug
                                              )
                                            : [
                                                  ...filter.collectionSlugs,
                                                  c.slug,
                                              ],
                                })
                            }
                        >
                            {c.name}
                        </Chip>
                    ))}
                    {(tags.data?.items ?? []).slice(0, 3).map((t) => (
                        <Chip
                            key={t.slug}
                            selected={filter.tagSlugs.includes(t.slug)}
                            onClick={() =>
                                update({
                                    ...filter,
                                    tagSlugs: filter.tagSlugs.includes(t.slug)
                                        ? filter.tagSlugs.filter(
                                              (s) => s !== t.slug
                                          )
                                        : [...filter.tagSlugs, t.slug],
                                })
                            }
                        >
                            #{t.name}
                        </Chip>
                    ))}
                </div>
                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        aria-expanded={showFilters}
                        onClick={() => setShowFilters(!showFilters)}
                        className="rounded-lg border border-control px-3 py-1.5 text-label text-default hover:bg-hovered"
                    >
                        Bộ lọc
                    </button>
                    <label className="flex items-center gap-2 text-label text-muted">
                        Sắp xếp{' '}
                        <select
                            value={sort}
                            onChange={(event) =>
                                setOption(
                                    'sort',
                                    event.target.value === 'newest'
                                        ? ''
                                        : event.target.value
                                )
                            }
                            className="rounded-lg border border-control bg-surface px-2 py-1.5 text-default"
                        >
                            <option value="newest">Mới nhất</option>
                            <option value="name">Tên A–Z</option>
                        </select>
                    </label>
                </div>
                {showFilters && (
                    <DocumentFilter
                        collections={collections.data?.items ?? []}
                        tags={tags.data?.items ?? []}
                        isCollectionsLoading={collections.isPending}
                        isTagsLoading={tags.isPending}
                        value={filter}
                        onChange={update}
                    />
                )}
                {documents.isPending ? (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                        {Array.from({ length: 6 }, (_, i) => (
                            <Skeleton
                                key={i}
                                className="aspect-[3/4] rounded-lg"
                            />
                        ))}
                    </div>
                ) : documents.isError ? (
                    <div
                        role="alert"
                        className="rounded-xl bg-surface p-6 text-neg"
                    >
                        Không thể tải tài liệu.{' '}
                        <button
                            type="button"
                            onClick={() => void documents.refetch()}
                            className="underline"
                        >
                            Thử lại
                        </button>
                    </div>
                ) : results.length === 0 ? (
                    <EmptyState title="Không có tài liệu phù hợp" />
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
