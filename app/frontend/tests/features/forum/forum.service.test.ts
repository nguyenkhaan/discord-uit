import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { privateClient } from '@/api/client';
import { uploadForumMedia } from '@/features/forum/forum.service';

const originalPost = privateClient.post;
afterEach(() => { privateClient.post = originalPost; });

test('forum image upload sends multipart instead of the JSON client default', async () => {
    let request: unknown[] = [];
    privateClient.post = (async (...args: unknown[]) => {
        request = args;
        return { data: { mediaId: 'media', url: 'https://signed' } };
    }) as typeof privateClient.post;

    const file = new File(['image'], 'cover.png', { type: 'image/png' });
    await uploadForumMedia(file);

    assert.equal(request[0], '/forum/media');
    assert.equal(((request[1] as FormData).get('file') as File).name, file.name);
    assert.deepEqual(request[2], { headers: { 'Content-Type': 'multipart/form-data' } });
});
