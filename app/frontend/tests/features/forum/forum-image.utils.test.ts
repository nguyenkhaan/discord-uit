import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stripForumImageSources } from '@/features/forum/forum-image.utils';

test('strips temporary image URLs while keeping owned media IDs and alt text', () => {
    const content = { type: 'doc', content: [{ type: 'image', attrs: {
        src: 'https://expired', mediaId: 'media-id', alt: 'Chart', title: null,
    } }] };
    assert.deepEqual(stripForumImageSources(content).content?.[0].attrs, {
        mediaId: 'media-id', alt: 'Chart',
    });
});
