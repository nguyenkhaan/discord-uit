import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { publicClient } from '@/api/client';
import { getRealtimeSocket } from '@/api/socket';

async function handshakeAuth(): Promise<object> {
    const auth = getRealtimeSocket().auth;
    assert.equal(typeof auth, 'function');
    if (typeof auth !== 'function') throw new Error('Expected socket auth callback');
    return new Promise((resolve) => auth(resolve));
}

describe('Socket.IO authentication across service hostnames', () => {
    it('fetches a fresh access token for each handshake without sending the refresh token', async () => {
        const originalPost = publicClient.post;
        const calls: unknown[][] = [];
        let counter = 0;
        publicClient.post = (async (...args: unknown[]) => {
            calls.push(args);
            return { data: { accessToken: `access-${++counter}`, refreshToken: 'private-refresh' } };
        }) as unknown as typeof publicClient.post;

        try {
            assert.deepEqual(await handshakeAuth(), { accessToken: 'access-1' });
            assert.deepEqual(await handshakeAuth(), { accessToken: 'access-2' });
            assert.deepEqual(calls, [['/auth/refresh'], ['/auth/refresh']]);
        } finally {
            publicClient.post = originalPost;
        }
    });

    it('does not reuse a token or expose refresh errors when refresh fails', async () => {
        const originalPost = publicClient.post;
        publicClient.post = (async () => {
            throw new Error('Internal authentication detail');
        }) as typeof publicClient.post;

        try {
            assert.deepEqual(await handshakeAuth(), {});
        } finally {
            publicClient.post = originalPost;
        }
    });
});
