import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    filterTags,
    formatCollectionCategories,
    isTaxonomyUnused,
} from '@/features/admin/admin-taxonomy.utils';
import type { TaxonomyTag } from '@/features/taxonomy/taxonomy.type';

const tag = (slug: string, name: string, documentCount = 1): TaxonomyTag => ({
    id: slug,
    slug,
    name,
    description: '',
    documentCount,
    classificationCount: 0,
    updatedAt: '',
});

const TAGS = [
    tag('co-so-du-lieu', 'Cơ sở dữ liệu'),
    tag('mang-may-tinh', 'Mạng máy tính'),
    tag('react', 'React'),
];

describe('formatCollectionCategories', () => {
    it('shows two tag names and folds the rest into +N', () => {
        assert.equal(
            formatCollectionCategories(
                ['co-so-du-lieu', 'mang-may-tinh', 'react', 'sql'],
                TAGS
            ),
            'Cơ sở dữ liệu, Mạng máy tính, +2'
        );
    });

    it('lists short sets fully, falls back to slug and dashes when empty', () => {
        assert.equal(formatCollectionCategories(['react'], TAGS), 'React');
        assert.equal(
            formatCollectionCategories(['react', 'da-xoa'], TAGS),
            'React, da-xoa'
        );
        assert.equal(formatCollectionCategories([], TAGS), '—');
    });
});

describe('filterTags', () => {
    it('matches name or slug, ignores case and a leading #', () => {
        assert.deepEqual(
            filterTags(TAGS, '#REACT').map((item) => item.slug),
            ['react']
        );
        assert.deepEqual(
            filterTags(TAGS, 'mạng').map((item) => item.slug),
            ['mang-may-tinh']
        );
        assert.equal(filterTags(TAGS, '   ').length, 3);
    });
});

describe('isTaxonomyUnused', () => {
    it('is true only without documents and AI classifications', () => {
        assert.equal(isTaxonomyUnused(tag('x', 'X', 0)), true);
        assert.equal(isTaxonomyUnused(tag('x', 'X', 2)), false);
        assert.equal(
            isTaxonomyUnused({ ...tag('x', 'X', 0), classificationCount: 1 }),
            false
        );
    });
});
