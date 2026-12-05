import { it } from 'node:test';
import assert from 'node:assert/strict';
import { hueFromString } from '@/lib/hue';
it('maps strings deterministically to integer hues', () => {
    assert.equal(hueFromString('SE347'), hueFromString('SE347'));
    for (const s of ['', 'a', 'ế'.repeat(500)]) {
        const h = hueFromString(s);
        assert.ok(Number.isInteger(h) && h >= 0 && h < 360);
    }
});
