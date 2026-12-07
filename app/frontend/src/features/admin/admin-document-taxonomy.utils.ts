import { slugify } from '@/features/taxonomy/taxonomy.utils';

export interface TaxonomySelection {
    collectionSlugs: string[];
    tagSlugs: string[];
}

export function hasTaxonomySelectionChanged(
    current: TaxonomySelection,
    baseline: TaxonomySelection
): boolean {
    return (
        !haveSameValues(current.collectionSlugs, baseline.collectionSlugs) ||
        !haveSameValues(current.tagSlugs, baseline.tagSlugs)
    );
}

function haveSameValues(left: string[], right: string[]): boolean {
    if (left.length !== right.length) return false;

    const rightValues = new Set(right);
    return left.every((value) => rightValues.has(value));
}

interface TaxonomyOptionLike {
    value: string;
    label: string;
}

/**
 * Chỉ đề xuất tạo collection/tag mới khi từ khóa có thể tạo slug hợp lệ
 * và không trùng tên hay slug của lựa chọn hiện có.
 */
export function shouldOfferTaxonomyCreation(
    options: TaxonomyOptionLike[],
    query: string
): boolean {
    const name = query.trim().toLocaleLowerCase('vi');
    const slug = slugify(query);
    if (!name || !slug) return false;
    return !options.some(
        (option) =>
            option.label.toLocaleLowerCase('vi') === name ||
            option.value === slug
    );
}
