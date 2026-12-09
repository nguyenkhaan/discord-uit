import { Download, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { CountBadge } from '@/components/common/CountBadge';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';
import {
    countForDocumentListTab,
    DOCUMENT_LIST_STATUS,
    DOCUMENT_LIST_TABS,
    parseDocumentListTab,
    type DocumentListTab,
} from '@/features/admin/admin-document-list.utils';
import { getCurrentDocumentStatus } from '@/features/admin/admin-document-status.utils';
import { downloadCsv, formatAdminDate } from '@/features/admin/admin.utils';
import { AdminDocumentRow } from '@/features/admin/components/AdminDocumentRow';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import { ADMIN_TH_CLASS } from '@/features/admin/components/adminVariants';
import { ALL_DOCUMENT_FILTER } from '@/features/documents/admin-document.utils';
import {
    useAdminSubmissionStatusCountsQuery,
    useAdminSubmissionsQuery,
} from '@/features/documents/document.hooks';
import { listAllAdminSubmissions } from '@/features/documents/document.service';
import {
    useAdminCollectionsQuery,
    useAdminTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;
const COLUMN_COUNT = 6;

type Filter = typeof ALL_DOCUMENT_FILTER | string;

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
    const collectionsQuery = useAdminCollectionsQuery();
    const tagsQuery = useAdminTagsQuery();
    const countsQuery = useAdminSubmissionStatusCountsQuery();
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const [tagSlug, setTagSlug] = useState<Filter>(ALL_DOCUMENT_FILTER);
    const [isExporting, setIsExporting] = useState(false);
    const [exportFailed, setExportFailed] = useState(false);
    const tab = parseDocumentListTab(searchParams.get('status'));
    const collectionSlug: Filter =
        searchParams.get('collection') ?? ALL_DOCUMENT_FILTER;
    const filterKey = `${tab}\n${collectionSlug}\n${tagSlug}\n${search}`;
    const [pageState, setPageState] = useState({ key: '', page: 1 });
    const currentPage = pageState.key === filterKey ? pageState.page : 1;
    const setCurrentPage = (next: number) =>
        setPageState({ key: filterKey, page: next });

    // Lọc, tìm kiếm và phân trang chạy trên server để không phải tải toàn bộ tài liệu
    const filters = {
        status: tab,
        q: search.trim(),
        collection:
            collectionSlug === ALL_DOCUMENT_FILTER ? '' : collectionSlug,
        tag: tagSlug === ALL_DOCUMENT_FILTER ? '' : tagSlug,
        sort: 'newest' as const,
    };
    const documentsQuery = useAdminSubmissionsQuery({
        ...filters,
        page: currentPage - 1,
        size: PAGE_SIZE,
    });

    const pageItems = documentsQuery.data?.items ?? [];
    const totalItems = documentsQuery.data?.totalElements ?? 0;
    const totalPages = Math.max(1, documentsQuery.data?.totalPages ?? 1);
    const pageStart = (currentPage - 1) * PAGE_SIZE;
    // Danh sách có thể ngắn lại sau khi duyệt/gỡ: lùi về trang cuối còn dữ liệu
    if (
        documentsQuery.data &&
        !documentsQuery.isPlaceholderData &&
        currentPage > totalPages
    ) {
        setCurrentPage(totalPages);
    }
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

    async function exportCsv() {
        setIsExporting(true);
        setExportFailed(false);
        try {
            const rows = await listAllAdminSubmissions(filters);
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
                rows.map((item) => [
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
        } catch {
            setExportFailed(true);
        } finally {
            setIsExporting(false);
        }
    }

    function retryLoad() {
        void Promise.all([
            documentsQuery.refetch(),
            countsQuery.refetch(),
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
                        onClick={() => void exportCsv()}
                        disabled={isLoading || isExporting || totalItems === 0}
                    >
                        <Download
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        {isExporting ? 'Đang xuất…' : 'Xuất CSV'}
                    </Button>
                }
            />
            {exportFailed && (
                <Notice tone="neg" className="mb-3">
                    Không xuất được CSV. Vui lòng thử lại.
                </Notice>
            )}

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
                                        count={
                                            countForDocumentListTab(
                                                countsQuery.data,
                                                item.value
                                            ) ?? 0
                                        }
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
                                {pageItems.length === 0 ? (
                                    <AdminEmptyRow
                                        colSpan={COLUMN_COUNT}
                                        emptyIcon={FileText}
                                        emptyTitle="Chưa có tài liệu nào"
                                        isFiltering={isFiltering}
                                    />
                                ) : (
                                    pageItems.map((item) => (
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
                        end={Math.min(pageStart + pageItems.length, totalItems)}
                        itemLabel="tài liệu"
                        onPageChange={setCurrentPage}
                        page={currentPage}
                        start={pageStart}
                        totalItems={totalItems}
                        totalPages={totalPages}
                    />
                </div>
            )}
        </div>
    );
}
