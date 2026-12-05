import { Download, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { CountBadge } from '@/components/common/CountBadge';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';
import {
    countDocumentListTab,
    DOCUMENT_LIST_STATUS,
    DOCUMENT_LIST_TABS,
    matchesDocumentListTab,
    parseDocumentListTab,
    type DocumentListTab,
} from '@/features/admin/admin-document-list.utils';
import { getCurrentDocumentStatus } from '@/features/admin/admin-document-status.utils';
import {
    downloadCsv,
    formatAdminDate,
    paginate,
} from '@/features/admin/admin.utils';
import { AdminDocumentRow } from '@/features/admin/components/AdminDocumentRow';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { ADMIN_TH_CLASS } from '@/features/admin/components/adminVariants';
import { ALL_DOCUMENT_FILTER } from '@/features/documents/admin-document.utils';
import { useAdminSubmissionsQuery } from '@/features/documents/document.hooks';
import type { DocumentSubmission } from '@/features/documents/document.type';
import {
    useAdminCollectionsQuery,
    useAdminTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;
const COLUMN_COUNT = 6;

type Filter = typeof ALL_DOCUMENT_FILTER | string;

function matchesSearch(item: DocumentSubmission, query: string) {
    const term = query.trim().toLocaleLowerCase('vi');
    if (!term) return true;
    return [item.title, item.slug, item.submittedBy ?? '']
        .join(' ')
        .toLocaleLowerCase('vi')
        .includes(term);
}

/** Khung chờ giữ đúng bố cục tab, bộ lọc và bảng của M05. */
function AdminDocumentListSkeleton() {
    return (
        <div aria-label="Đang tải danh sách tài liệu" role="status">
            <div className="flex gap-5 border-b border-line pb-2.5">
                {DOCUMENT_LIST_TABS.map((tab) => (
                    <Skeleton key={tab.value} className="h-4 w-20" />
                ))}
            </div>
            <div className="flex gap-2 py-3">
                <Skeleton className="h-9 w-80" />
                <Skeleton className="h-9 w-40" />
                <Skeleton className="h-9 w-32" />
            </div>
            {[0, 1, 2, 3, 4].map((row) => (
                <div
                    key={row}
                    className="flex items-center gap-3 border-b border-rule py-2.5"
                >
                    <Skeleton className="h-[45px] w-[34px]" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                </div>
            ))}
        </div>
    );
}

export default function AdminDocumentListPage() {
    const documentsQuery = useAdminSubmissionsQuery();
    const collectionsQuery = useAdminCollectionsQuery();
    const tagsQuery = useAdminTagsQuery();
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const [tagSlug, setTagSlug] = useState<Filter>(ALL_DOCUMENT_FILTER);
    const tab = parseDocumentListTab(searchParams.get('status'));
    const collectionSlug: Filter =
        searchParams.get('collection') ?? ALL_DOCUMENT_FILTER;
    const filterKey = `${tab}\n${collectionSlug}\n${tagSlug}\n${search}`;
    const [pageState, setPageState] = useState({ key: '', page: 1 });
    const currentPage = pageState.key === filterKey ? pageState.page : 1;
    const setCurrentPage = (next: number) =>
        setPageState({ key: filterKey, page: next });

    const submissions = useMemo(
        () => documentsQuery.data ?? [],
        [documentsQuery.data]
    );
    const collections = useMemo(
        () => collectionsQuery.data?.items ?? [],
        [collectionsQuery.data?.items]
    );
    const tags = useMemo(
        () => tagsQuery.data?.items ?? [],
        [tagsQuery.data?.items]
    );
    const collectionNameBySlug = useMemo(
        () => new Map(collections.map((item) => [item.slug, item.name])),
        [collections]
    );

    const filtered = useMemo(
        () =>
            submissions.filter(
                (item) =>
                    matchesDocumentListTab(item, tab) &&
                    (collectionSlug === ALL_DOCUMENT_FILTER ||
                        item.collectionSlugs.includes(collectionSlug)) &&
                    (tagSlug === ALL_DOCUMENT_FILTER ||
                        item.tagSlugs.includes(tagSlug)) &&
                    matchesSearch(item, search)
            ),
        [submissions, tab, collectionSlug, tagSlug, search]
    );
    const pageSlice = paginate(filtered, currentPage, PAGE_SIZE);
    const isFiltering =
        search.trim() !== '' ||
        collectionSlug !== ALL_DOCUMENT_FILTER ||
        tagSlug !== ALL_DOCUMENT_FILTER ||
        tab !== 'ALL';

    const isLoading =
        documentsQuery.isLoading ||
        collectionsQuery.isLoading ||
        tagsQuery.isLoading;
    const hasLoadError =
        documentsQuery.isError || collectionsQuery.isError || tagsQuery.isError;

    function updateParam(key: 'status' | 'collection', value: string) {
        const next = new URLSearchParams(searchParams);
        if (value === ALL_DOCUMENT_FILTER) next.delete(key);
        else next.set(key, value);
        setSearchParams(next, { replace: true });
        setCurrentPage(1);
    }

    function selectTab(next: DocumentListTab) {
        updateParam('status', next);
    }

    function exportCsv() {
        downloadCsv(
            'danh-sach-tai-lieu.csv',
            [
                'Tiêu đề',
                'Slug',
                'Người gửi',
                'Collection',
                'Trạng thái',
                'Ngày gửi',
            ],
            filtered.map((item) => [
                item.title,
                item.slug,
                item.submittedBy ?? '',
                item.collectionSlugs
                    .map((slug) => collectionNameBySlug.get(slug) ?? slug)
                    .join(', '),
                DOCUMENT_LIST_STATUS[getCurrentDocumentStatus(item)].label,
                formatAdminDate(item.submittedAt),
            ])
        );
    }

    function retryLoad() {
        void Promise.all([
            documentsQuery.refetch(),
            collectionsQuery.refetch(),
            tagsQuery.refetch(),
        ]);
    }

    return (
        <div className="flex flex-col">
            <AdminPageHeader
                title="Danh sách tài liệu"
                description="Duyệt, lọc và xem trước các tài liệu được gửi lên hệ thống."
                action={
                    <Button
                        variant="secondary"
                        onClick={exportCsv}
                        disabled={isLoading || filtered.length === 0}
                    >
                        <Download
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        Xuất CSV
                    </Button>
                }
            />

            {isLoading ? (
                <AdminDocumentListSkeleton />
            ) : hasLoadError ? (
                <Notice tone="neg" className="items-center justify-between">
                    <span>Không tải được danh sách tài liệu.</span>
                    <Button onClick={retryLoad} size="sm" variant="secondary">
                        <RotateCcw
                            size={14}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        Thử lại
                    </Button>
                </Notice>
            ) : (
                <div className="flex flex-col gap-3">
                    <div
                        aria-label="Lọc theo trạng thái tài liệu"
                        className="flex gap-5 overflow-x-auto border-b border-line"
                        role="tablist"
                    >
                        {DOCUMENT_LIST_TABS.map((item) => {
                            const selected = tab === item.value;
                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => selectTab(item.value)}
                                    className={cn(
                                        '-mb-px flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 text-label transition-colors focus-visible:outline-2 focus-visible:outline-accent',
                                        selected
                                            ? 'border-accent font-semibold text-strong'
                                            : 'border-transparent text-muted hover:text-strong'
                                    )}
                                >
                                    {item.label}
                                    <CountBadge
                                        count={countDocumentListTab(
                                            submissions,
                                            item.value
                                        )}
                                        max={9999}
                                        tone="neutral"
                                    />
                                </button>
                            );
                        })}
                    </div>
                    <AdminTableToolbar
                        searchLabel="Tìm kiếm tài liệu"
                        searchPlaceholder="Tìm theo tên, slug hoặc người gửi…"
                        searchValue={search}
                        onSearchChange={(value) => {
                            setSearch(value);
                            setCurrentPage(1);
                        }}
                        filters={
                            <>
                                <AdminFilterSelect
                                    label="Collection"
                                    value={collectionSlug}
                                    onChange={(value) =>
                                        updateParam('collection', value)
                                    }
                                    options={[
                                        {
                                            value: ALL_DOCUMENT_FILTER,
                                            label: 'Tất cả',
                                        },
                                        ...collections.map((item) => ({
                                            value: item.slug,
                                            label: item.name,
                                        })),
                                    ]}
                                />
                                <AdminFilterSelect
                                    label="Tag"
                                    value={tagSlug}
                                    onChange={(value) => {
                                        setTagSlug(value);
                                        setCurrentPage(1);
                                    }}
                                    options={[
                                        {
                                            value: ALL_DOCUMENT_FILTER,
                                            label: 'Tất cả',
                                        },
                                        ...tags.map((item) => ({
                                            value: item.slug,
                                            label: item.name,
                                        })),
                                    ]}
                                />
                            </>
                        }
                    />
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[920px] table-fixed border-collapse">
                            <thead>
                                <tr className="border-b border-line">
                                    {[
                                        'Tài liệu',
                                        'Người gửi',
                                        'Gợi ý phân loại',
                                        'Trang',
                                        'Trạng thái',
                                        'Đã gửi',
                                    ].map((label) => (
                                        <th
                                            key={label}
                                            scope="col"
                                            className={cn(
                                                ADMIN_TH_CLASS,
                                                label === 'Tài liệu' && 'w-[30%]',
                                                label === 'Người gửi' && 'w-[16%]',
                                                label === 'Gợi ý phân loại' && 'w-[27%]',
                                                label === 'Trang' && 'w-[7%]',
                                                label === 'Trạng thái' && 'w-[10%]',
                                                label === 'Đã gửi' && 'w-[10%]',
                                                label === 'Trang' &&
                                                    'text-right'
                                            )}
                                        >
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {pageSlice.items.length === 0 ? (
                                    <AdminEmptyRow
                                        colSpan={COLUMN_COUNT}
                                        emptyIcon={FileText}
                                        emptyTitle="Chưa có tài liệu nào"
                                        isFiltering={isFiltering}
                                    />
                                ) : (
                                    pageSlice.items.map((item) => (
                                        <AdminDocumentRow
                                            key={item.submissionId}
                                            submission={item}
                                        />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <AdminPagination
                        compact
                        end={pageSlice.end}
                        itemLabel="tài liệu"
                        onPageChange={setCurrentPage}
                        page={pageSlice.page}
                        start={pageSlice.start}
                        totalItems={filtered.length}
                        totalPages={pageSlice.totalPages}
                    />
                </div>
            )}
        </div>
    );
}
