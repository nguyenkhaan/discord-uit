import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    MAX_AVATAR_BYTES,
    MAX_COVER_BYTES,
    validateProfileImage,
} from '@/features/profile/profile.service';

function makeFile(size: number, type: string, name = 'pic.png'): File {
    return new File([new Uint8Array(size)], name, { type });
}

describe('profile image validation', () => {
    it('accepts valid PNG/JPEG/WEBP within avatar and cover limits', () => {
        assert.equal(validateProfileImage(makeFile(1024, 'image/png'), 'avatar'), null);
        assert.equal(validateProfileImage(makeFile(MAX_AVATAR_BYTES, 'image/jpeg'), 'avatar'), null);
        assert.equal(validateProfileImage(makeFile(MAX_COVER_BYTES, 'image/webp'), 'cover'), null);
    });

    it('rejects empty, unsupported, or oversized images', () => {
        assert.ok(validateProfileImage(makeFile(0, 'image/png'), 'avatar'));
        assert.ok(validateProfileImage(makeFile(1024, 'application/pdf', 'doc.pdf'), 'avatar'));
        assert.ok(validateProfileImage(makeFile(MAX_AVATAR_BYTES + 1, 'image/png'), 'avatar'));
        assert.ok(validateProfileImage(makeFile(MAX_COVER_BYTES + 1, 'image/png'), 'cover'));
    });
});
