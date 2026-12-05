import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatAdminAge } from '@/features/admin/admin.utils';

describe('formatAdminAge', () => {
    const now = Date.parse('2026-12-05T09:42:00Z');
    const ago = (ms: number) => new Date(now - ms).toISOString();

    it('rounds up to at least one minute and uses minutes under an hour', () => {
        assert.equal(formatAdminAge(ago(10 * 1000), now), '1 phút');
        assert.equal(formatAdminAge(ago(12 * 60 * 1000), now), '12 phút');
    });

    it('switches to hours, then days', () => {
        assert.equal(formatAdminAge(ago(6 * 3600 * 1000), now), '6 giờ');
        assert.equal(formatAdminAge(ago(3 * 86400 * 1000), now), '3 ngày');
    });

    it('returns empty for invalid dates and never goes negative', () => {
        assert.equal(formatAdminAge('không phải ngày', now), '');
        assert.equal(
            formatAdminAge(new Date(now + 60_000).toISOString(), now),
            '1 phút'
        );
    });
});
