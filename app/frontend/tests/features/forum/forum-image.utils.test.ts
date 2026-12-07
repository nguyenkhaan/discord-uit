import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readCoverPosition, stripForumImageSources, withCoverPosition } from '@/features/forum/forum-image.utils';

test('strips temporary image URLs while keeping owned media IDs and alt text', () => {
    const content = { type: 'doc', content: [{ type: 'image', attrs: {
        src: 'https://expired', mediaId: 'media-id', alt: 'Chart', title: null,
    } }] };
    assert.deepEqual(stripForumImageSources(content).content?.[0].attrs, {
        mediaId: 'media-id', alt: 'Chart',
    });
});

test('keeps the chosen cover alignment in post content and defaults old posts to center', () => {
    const content = withCoverPosition({ type: 'doc', content: [] }, 'bottom');
    assert.equal(readCoverPosition(JSON.stringify(content)), 'bottom');
    assert.equal(readCoverPosition('{"type":"doc"}'), 'center');
    assert.equal(readCoverPosition('invalid'), 'center');
});
