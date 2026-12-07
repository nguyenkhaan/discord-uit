import assert from 'node:assert/strict';
import { it } from 'node:test';
import { isSearchShortcut } from '@/lib/keyboard';
import { hasOwnMobileHeader } from '@/components/layout/navigation';
it('recognizes search shortcuts and pages with mobile headers', () => {
    assert.equal(
        isSearchShortcut({ key: 'k', ctrlKey: true, metaKey: false }),
        true
    );
    assert.equal(
        isSearchShortcut({ key: 'K', ctrlKey: false, metaKey: true }),
        true
    );
    assert.equal(
        isSearchShortcut({ key: 'k', ctrlKey: false, metaKey: false }),
        false
    );
    assert.equal(
        isSearchShortcut({ key: 'j', ctrlKey: true, metaKey: false }),
        false
    );
    assert.equal(hasOwnMobileHeader('/documents'), true);
    assert.equal(hasOwnMobileHeader('/servers/abc'), true);
    assert.equal(hasOwnMobileHeader('/servers'), false);
    assert.equal(hasOwnMobileHeader('/home'), false);
});
