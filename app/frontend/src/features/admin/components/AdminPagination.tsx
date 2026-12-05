import { ChevronLeft, ChevronRight } from 'lucide-react';

import { formatAdminNumber, getPageItems } from '@/features/admin/admin.utils';
import { cn } from '@/lib/utils';

interface AdminPaginationProps {
    compact?: boolean;
    page: number;
    totalPages: number;
    start: number;
    end: number;
    totalItems: number;
    /** Danh từ hiển thị, ví dụ: "báo cáo", "người dùng" */
    itemLabel: string;
    onPageChange: (page: number) => void;
}

const PAGE_BUTTON_CLASS =
    'grid size-7 cursor-pointer place-items-center rounded-lg border border-control text-caption text-default transition-colors hover:border-faint hover:bg-hovered focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45';

export function AdminPagination({
    compact = false,
    page,
    totalPages,
    start,
    end,
    totalItems,
    itemLabel,
    onPageChange,
}: AdminPaginationProps) {
    const summary =
        totalItems === 0
            ? `Không có ${itemLabel}`
            : compact
              ? `${start + 1}–${end} trong ${formatAdminNumber(totalItems)}`
              : `Hiển thị ${start + 1} - ${end} của ${formatAdminNumber(totalItems)} ${itemLabel}`;

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-between gap-3 sm:flex-row',
                compact ? 'px-0 py-3' : 'border-t border-rule px-4 py-4'
            )}
        >
            <p
                aria-live="polite"
                className="text-caption text-faint tabular-nums"
            >
                {summary}
            </p>
            <nav
                aria-label="Phân trang"
                className="flex flex-wrap items-center gap-1.5"
            >
                <button
                    aria-label="Trang trước"
                    className={PAGE_BUTTON_CLASS}
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    type="button"
                >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                {!compact &&
                    getPageItems(page, totalPages).map((item, index) =>
                        item === 'ellipsis' ? (
                            <span
                                aria-hidden="true"
                                className="w-6 text-center text-sm text-muted"
                                key={`gap-${index}`}
                            >
                                …
                            </span>
                        ) : (
                            <button
                                aria-current={
                                    item === page ? 'page' : undefined
                                }
                                aria-label={`Trang ${item}`}
                                className={cn(
                                    PAGE_BUTTON_CLASS,
                                    'w-auto min-w-9 px-2',
                                    item === page &&
                                        'border-accent bg-accent text-on-accent hover:border-accent hover:text-on-accent'
                                )}
                                key={item}
                                onClick={() => onPageChange(item)}
                                type="button"
                            >
                                {formatAdminNumber(item)}
                            </button>
                        )
                    )}
                <button
                    aria-label="Trang sau"
                    className={PAGE_BUTTON_CLASS}
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    type="button"
                >
                    <ChevronRight aria-hidden="true" className="size-4" />
                </button>
            </nav>
        </div>
    );
}
