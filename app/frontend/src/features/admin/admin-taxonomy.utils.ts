import type {
    TaxonomyItem,
    TaxonomyTag,
} from '@/features/taxonomy/taxonomy.type';

/** Số danh mục hiện tên trước khi gộp thành "+N" (cột "Danh mục" của M07). */
const VISIBLE_CATEGORY_COUNT = 2;

/**
 * Danh mục của collection từ các tag gắn kèm, dạng "Cơ sở dữ liệu, Mạng máy tính, +39".
 * Tag không còn tồn tại thì dùng slug; không có tag nào thì trả "—".
 */
export function formatCollectionCategories(
    tagSlugs: readonly string[],
    tags: readonly TaxonomyTag[]
): string {
    if (tagSlugs.length === 0) return '—';
    const nameBySlug = new Map(tags.map((tag) => [tag.slug, tag.name]));
    const names = tagSlugs
        .slice(0, VISIBLE_CATEGORY_COUNT)
        .map((slug) => nameBySlug.get(slug) ?? slug);
    const rest = tagSlugs.length - names.length;
    return rest > 0 ? `${names.join(', ')}, +${rest}` : names.join(', ');
}

/** Lọc tag theo tên hoặc slug, không phân biệt hoa thường; bỏ "#" người dùng gõ. */
export function filterTags(
    tags: readonly TaxonomyTag[],
    query: string
): TaxonomyTag[] {
    const term = query.trim().replace(/^#/, '').toLocaleLowerCase('vi');
    if (!term) return [...tags];
    return tags.filter(
        (tag) =>
            tag.name.toLocaleLowerCase('vi').includes(term) ||
            tag.slug.toLocaleLowerCase('vi').includes(term)
    );
}

/** Taxonomy chưa gắn tài liệu và chưa được AI dùng thì xoá được ngay. */
export function isTaxonomyUnused(item: TaxonomyItem): boolean {
    return item.documentCount === 0 && item.classificationCount === 0;
}
