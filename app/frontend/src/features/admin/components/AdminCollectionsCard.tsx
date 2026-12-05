import {
    Ellipsis,
    FileText,
    FolderOpen,
    Pencil,
    Search,
    Trash2,
} from 'lucide-react';
import { useId } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { EmptyState } from '@/components/common/EmptyState';
import { AdminTaxonomyPagination } from '@/features/admin/components/AdminTaxonomyPagination';
import { formatCollectionCategories } from '@/features/admin/admin-taxonomy.utils';
import { formatAdminNumber } from '@/features/admin/admin.utils';
import {
    ADMIN_TD_CLASS,
    ADMIN_TH_CLASS,
} from '@/features/admin/components/adminVariants';
import type {
    TaxonomyCollection,
    TaxonomyTag,
} from '@/features/taxonomy/taxonomy.type';
import { cn } from '@/lib/utils';

/** Bảng Collections của M07: tên, tag, số tài liệu và menu thao tác. */
export function AdminCollectionsCard({
    collections,
    tags,
    onEdit,
    onDelete,
    query = '',
    onQueryChange,
    page,
    totalElements,
    totalPages,
    onPageChange,
}: {
    collections: TaxonomyCollection[];
    tags: TaxonomyTag[];
    onEdit: (collection: TaxonomyCollection) => void;
    onDelete: (collection: TaxonomyCollection) => void;
    query?: string;
    onQueryChange?: (value: string) => void;
    page?: number;
    totalElements?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
}) {
    const navigate = useNavigate();
    const searchId = useId();
    return (
        <Card
            as="section"
            padding="none"
            aria-labelledby="admin-collections-title"
            className="flex max-h-[65dvh] min-w-0 flex-1 flex-col overflow-hidden pt-4 xl:max-h-full"
        >
            <div className="flex shrink-0 items-center gap-2 px-4 pb-3">
                <h2
                    id="admin-collections-title"
                    className="flex-1 text-section font-semibold text-strong"
                >
                    Collections
                </h2>
                <span className="text-caption text-faint tabular-nums">
                    {totalElements ?? collections.length}
                </span>
                {onQueryChange && (
                    <>
                        <label htmlFor={searchId} className="sr-only">
                            Tìm collection
                        </label>
                        <div className="flex h-[30px] w-[200px] items-center gap-2 rounded-lg border border-control bg-surface px-2.5 text-faint transition-[border-color,box-shadow] focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft">
                            <Search
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                            <input
                                id={searchId}
                                type="search"
                                value={query}
                                onChange={(event) =>
                                    onQueryChange(event.target.value)
                                }
                                placeholder="Tìm collection…"
                                className="min-w-0 flex-1 bg-transparent text-label text-default outline-none placeholder:text-faint"
                            />
                        </div>
                    </>
                )}
            </div>
            {collections.length === 0 ? (
                <EmptyState
                    icon={
                        <FolderOpen
                            size={24}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    }
                    title={
                        query.trim()
                            ? 'Không tìm thấy collection'
                            : 'Chưa có collection nào'
                    }
                />
            ) : (
                <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
                    <table className="w-full min-w-[520px] border-separate border-spacing-0">
                        <thead className="sticky top-0 z-10 bg-surface">
                            <tr>
                                <th
                                    scope="col"
                                    className={cn(
                                        ADMIN_TH_CLASS,
                                        'border-b border-line bg-surface'
                                    )}
                                >
                                    Tên
                                </th>
                                <th
                                    scope="col"
                                    className={cn(
                                        ADMIN_TH_CLASS,
                                        'border-b border-line bg-surface'
                                    )}
                                >
                                    Tag
                                </th>
                                <th
                                    scope="col"
                                    className={cn(
                                        ADMIN_TH_CLASS,
                                        'border-b border-line bg-surface text-right'
                                    )}
                                >
                                    Tài liệu
                                </th>
                                <th
                                    scope="col"
                                    className={cn(
                                        ADMIN_TH_CLASS,
                                        'border-b border-line bg-surface'
                                    )}
                                >
                                    <span className="sr-only">Thao tác</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {collections.map((collection) => (
                                <tr
                                    key={collection.id}
                                    className="group transition-colors hover:bg-hovered"
                                >
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'border-b border-rule font-medium text-strong group-last:border-b-0'
                                        )}
                                    >
                                        {collection.name}
                                    </td>
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'max-w-[260px] truncate border-b border-rule text-muted group-last:border-b-0'
                                        )}
                                    >
                                        {formatCollectionCategories(
                                            collection.tagSlugs,
                                            tags
                                        )}
                                    </td>
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'border-b border-rule text-right tabular-nums group-last:border-b-0'
                                        )}
                                    >
                                        {formatAdminNumber(
                                            collection.documentCount
                                        )}
                                    </td>
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'w-10 border-b border-rule text-right group-last:border-b-0'
                                        )}
                                    >
                                        <DropdownMenu
                                            label={`Thao tác với ${collection.name}`}
                                            triggerIcon={Ellipsis}
                                            className="inline-block text-faint"
                                            items={[
                                                {
                                                    key: 'edit',
                                                    label: 'Sửa collection',
                                                    icon: Pencil,
                                                    onSelect: () =>
                                                        onEdit(collection),
                                                },
                                                {
                                                    key: 'documents',
                                                    label: 'Xem tài liệu',
                                                    icon: FileText,
                                                    onSelect: () =>
                                                        navigate(
                                                            `/admin/documents/list?collection=${encodeURIComponent(collection.slug)}`
                                                        ),
                                                },
                                                {
                                                    key: 'delete',
                                                    label: 'Xóa collection',
                                                    icon: Trash2,
                                                    tone: 'danger',
                                                    onSelect: () =>
                                                        onDelete(collection),
                                                },
                                            ]}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {onPageChange && <AdminTaxonomyPagination page={page ?? 0} totalElements={totalElements ?? 0} totalPages={totalPages ?? 0} onPageChange={onPageChange} />}
        </Card>
    );
}
