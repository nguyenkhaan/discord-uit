import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    hasTaxonomySelectionChanged,
    shouldOfferTaxonomyCreation,
} from '@/features/admin/admin-document-taxonomy.utils';
import { slugify } from '@/features/taxonomy/taxonomy.utils';

describe('admin document taxonomy utilities', () => {
    it('treats taxonomy lists as equal regardless of order', () => {
        assert.equal(
            hasTaxonomySelectionChanged(
                {
                    collectionSlugs: ['ai-research', 'engineering'],
                    tagSlugs: ['ml', 'research'],
                },
                {
                    collectionSlugs: ['engineering', 'ai-research'],
                    tagSlugs: ['research', 'ml'],
                }
            ),
            false
        );
    });

    it('detects changed collection or tag selections', () => {
        assert.equal(
            hasTaxonomySelectionChanged(
                {
                    collectionSlugs: ['ai-research'],
                    tagSlugs: ['research'],
                },
                {
                    collectionSlugs: ['ai-research'],
                    tagSlugs: ['ml'],
                }
            ),
            true
        );
    });
});

describe('quick taxonomy creation', () => {
    const options = [{ value: 'hoc-may', label: 'Học máy' }];

    it('builds backend-compatible slugs from Vietnamese names', () => {
        assert.equal(slugify('  Đồ án Học máy 2026! '), 'do-an-hoc-may-2026');
    });

    it('offers creation only for new names that produce a slug', () => {
        assert.equal(shouldOfferTaxonomyCreation(options, 'Thị giác máy tính'), true);
        assert.equal(shouldOfferTaxonomyCreation(options, '   '), false);
        assert.equal(shouldOfferTaxonomyCreation(options, '!!!'), false);
    });

    it('does not offer creation when the name or slug already exists', () => {
        assert.equal(shouldOfferTaxonomyCreation(options, 'học MÁY'), false);
        assert.equal(shouldOfferTaxonomyCreation(options, 'Hoc May'), false);
    });
});
