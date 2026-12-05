import { Ellipsis, Hash, Pencil, Search, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';

import { Card } from '@/components/common/Card';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { EmptyState } from '@/components/common/EmptyState';
import {
    filterTags,
    isTaxonomyUnused,
} from '@/features/admin/admin-taxonomy.utils';
import { formatAdminNumber } from '@/features/admin/admin.utils';
import {
    ADMIN_TD_CLASS,
    ADMIN_TH_CLASS,
} from '@/features/admin/components/adminVariants';
import type { TaxonomyTag } from '@/features/taxonomy/taxonomy.type';
import { cn } from '@/lib/utils';

/**
 * Bảng Tags của M07: tìm tag, số tài liệu, người tạo và thao tác. Tag chưa được
 * dùng hiện nút "Xóa" trực tiếp như thiết kế.
 */
export function AdminTagsCard({
    tags,
    onEdit,
    onDelete,
}: {
    tags: TaxonomyTag[];
    onEdit: (tag: TaxonomyTag) => void;
    onDelete: (tag: TaxonomyTag) => void;
}) {
    const searchId = useId();
    const [query, setQuery] = useState('');
    const visible = filterTags(tags, query);

    return (
        <Card
            as="section"
            padding="none"
            aria-labelledby="admin-tags-title"
            className="flex max-h-[65dvh] w-full min-w-0 flex-col overflow-hidden pt-4 xl:max-h-full xl:w-[460px] xl:shrink-0"
        >
            <div className="flex shrink-0 items-center gap-2 px-4 pb-3">
                <h2
                    id="admin-tags-title"
                    className="flex-1 text-section font-semibold text-strong"
                >
                    Tags
                </h2>
                <label htmlFor={searchId} className="sr-only">
                    Tìm tag
                </label>
                <div className="flex h-[30px] w-[200px] items-center gap-2 rounded-lg border border-control bg-surface px-2.5 text-faint transition-[border-color,box-shadow] focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft">
                    <Search size={14} strokeWidth={1.6} aria-hidden="true" />
                    <input
                        id={searchId}
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Tìm tag…"
                        className="min-w-0 flex-1 bg-transparent text-label text-default outline-none placeholder:text-faint"
                    />
                </div>
            </div>
            {visible.length === 0 ? (
                <EmptyState
                    icon={
                        <Hash size={24} strokeWidth={1.6} aria-hidden="true" />
                    }
                    title={
                        query.trim() ? 'Không tìm thấy tag' : 'Chưa có tag nào'
                    }
                />
            ) : (
                <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
                    <table className="w-full min-w-[400px] border-separate border-spacing-0">
                        <thead className="sticky top-0 z-10 bg-surface">
                            <tr>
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
                                    Tạo bởi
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
                            {visible.map((tag) => {
                                const unused = isTaxonomyUnused(tag);
                                return (
                                    <tr
                                        key={tag.id}
                                        className="group transition-colors hover:bg-hovered"
                                    >
                                        <td
                                            className={cn(
                                                ADMIN_TD_CLASS,
                                                'border-b border-rule text-strong group-last:border-b-0'
                                            )}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => onEdit(tag)}
                                                className="rounded text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                            >
                                                #{tag.slug}
                                                <span className="sr-only">
                                                    {' '}
                                                    — sửa tag
                                                </span>
                                            </button>
                                        </td>
                                        <td
                                            className={cn(
                                                ADMIN_TD_CLASS,
                                                'border-b border-rule text-right tabular-nums group-last:border-b-0',
                                                tag.documentCount === 0 &&
                                                    'text-faint'
                                            )}
                                        >
                                            {formatAdminNumber(
                                                tag.documentCount
                                            )}
                                        </td>
                                        <td
                                            className={cn(
                                                ADMIN_TD_CLASS,
                                                'border-b border-rule text-faint group-last:border-b-0'
                                            )}
                                            title="API chưa trả thông tin người tạo"
                                        >
                                            Chưa rõ
                                        </td>
                                        <td
                                            className={cn(
                                                ADMIN_TD_CLASS,
                                                'w-10 border-b border-rule text-right whitespace-nowrap group-last:border-b-0'
                                            )}
                                        >
                                            {unused ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDelete(tag)
                                                    }
                                                    className="inline-flex h-7 items-center rounded-lg px-2.5 text-caption font-medium text-neg transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                                >
                                                    Xóa
                                                    <span className="sr-only">
                                                        {' '}
                                                        tag {tag.slug}
                                                    </span>
                                                </button>
                                            ) : (
                                                <DropdownMenu
                                                    label={`Thao tác với tag ${tag.slug}`}
                                                    triggerIcon={Ellipsis}
                                                    className="inline-block text-faint"
                                                    items={[
                                                        {
                                                            key: 'edit',
                                                            label: 'Sửa tag',
                                                            icon: Pencil,
                                                            onSelect: () =>
                                                                onEdit(tag),
                                                        },
                                                        {
                                                            key: 'delete',
                                                            label: 'Xóa tag',
                                                            icon: Trash2,
                                                            tone: 'danger',
                                                            onSelect: () =>
                                                                onDelete(tag),
                                                        },
                                                    ]}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );
}
