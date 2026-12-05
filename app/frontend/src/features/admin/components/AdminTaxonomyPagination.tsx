import { Button } from '@/components/common/Button';

export function AdminTaxonomyPagination({ page, totalPages, totalElements, onPageChange }: {
    page: number;
    totalPages: number;
    totalElements: number;
    onPageChange: (page: number) => void;
}) {
    return <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 py-2 text-caption text-muted">
        <span>{totalElements} mục · Trang {page + 1}/{Math.max(totalPages, 1)}</span>
        <div className="flex gap-1">
            <Button size="sm" variant="secondary" disabled={page === 0} onClick={() => onPageChange(page - 1)}>Trước</Button>
            <Button size="sm" variant="secondary" disabled={page + 1 >= totalPages} onClick={() => onPageChange(page + 1)}>Sau</Button>
        </div>
    </div>;
}
