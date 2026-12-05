import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatCallDuration } from '@/features/call/call.utils';

describe('formatCallDuration', () => {
    const start = '2026-12-05T09:00:00Z';
    const at = (seconds: number) => Date.parse(start) + seconds * 1000;

    it('formats elapsed time as mm:ss', () => {
        assert.equal(formatCallDuration(start, at(0)), '00:00');
        assert.equal(formatCallDuration(start, at(24 * 60 + 12)), '24:12');
    });

    it('keeps counting minutes past an hour', () => {
        assert.equal(formatCallDuration(start, at(75 * 60 + 5)), '75:05');
    });

    it('never goes negative and is empty without a valid start', () => {
        assert.equal(formatCallDuration(start, at(-30)), '00:00');
        assert.equal(formatCallDuration(undefined, at(10)), '');
        assert.equal(formatCallDuration('not-a-date', at(10)), '');
    });
});
