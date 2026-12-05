import { Ellipsis, FileText, FolderOpen, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { EmptyState } from '@/components/common/EmptyState';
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

/** Bảng Collections của M07: tên, danh mục (từ tag), số tài liệu và menu thao tác. */
export function AdminCollectionsCard({
    collections,
    tags,
    onEdit,
    onDelete,
}: {
    collections: TaxonomyCollection[];
    tags: TaxonomyTag[];
    onEdit: (collection: TaxonomyCollection) => void;
    onDelete: (collection: TaxonomyCollection) => void;
}) {
    const navigate = useNavigate();
    return (
        <Card
            as="section"
            padding="none"
            aria-labelledby="admin-collections-title"
            className="min-w-0 flex-1 overflow-hidden pt-4"
        >
            <div className="flex items-center px-4 pb-3">
                <h2
                    id="admin-collections-title"
                    className="flex-1 text-section font-semibold text-strong"
                >
                    Collections
                </h2>
                <span className="text-caption text-faint tabular-nums">
                    {collections.length}
                </span>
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
                    title="Chưa có collection nào"
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] border-collapse">
                        <thead>
                            <tr className="border-b border-line">
                                <th scope="col" className={ADMIN_TH_CLASS}>
                                    Tên
                                </th>
                                <th scope="col" className={ADMIN_TH_CLASS}>
                                    Danh mục
                                </th>
                                <th
                                    scope="col"
                                    className={cn(ADMIN_TH_CLASS, 'text-right')}
                                >
                                    Tài liệu
                                </th>
                                <th scope="col" className={ADMIN_TH_CLASS}>
                                    <span className="sr-only">Thao tác</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {collections.map((collection) => (
                                <tr
                                    key={collection.id}
                                    className="border-b border-rule transition-colors last:border-b-0 hover:bg-hovered"
                                >
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'font-medium text-strong'
                                        )}
                                    >
                                        {collection.name}
                                    </td>
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'max-w-[260px] truncate text-muted'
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
                                            'text-right tabular-nums'
                                        )}
                                    >
                                        {formatAdminNumber(
                                            collection.documentCount
                                        )}
                                    </td>
                                    <td
                                        className={cn(
                                            ADMIN_TD_CLASS,
                                            'w-10 text-right'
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
        </Card>
    );
}
