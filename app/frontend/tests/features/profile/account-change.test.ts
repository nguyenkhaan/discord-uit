import assert from 'node:assert/strict';
import { test } from 'node:test';
import { performAccountChange } from '@/features/profile/account-change';

test('does not log out or report success when the account change fails', async () => {
    let loggedOut = false;
    await assert.rejects(
        performAccountChange(
            async () => {
                throw new Error('Sai mật khẩu');
            },
            async () => {
                loggedOut = true;
            }
        ),
        /Sai mật khẩu/
    );
    assert.equal(loggedOut, false);
});
test('only reports a logout failure after a successful change', async () => {
    assert.deepEqual(
        await performAccountChange(
            async () => {},
            async () => {
                throw new Error('offline');
            }
        ),
        { logoutFailed: true }
    );
});
