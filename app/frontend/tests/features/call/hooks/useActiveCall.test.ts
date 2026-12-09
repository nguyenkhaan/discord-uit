import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';

import {
    activeCallKey,
    refreshCallState,
} from '@/features/call/hooks/useActiveCall';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';

test('refreshCallState marks the overview and the server active call stale', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(dashboardKeys.overview(), {
        callingServerIds: [],
    });
    queryClient.setQueryData(activeCallKey('123'), null);
    queryClient.setQueryData(activeCallKey('456'), null);

    await refreshCallState(queryClient, '123');

    const isStale = (key: readonly unknown[]) =>
        queryClient.getQueryState(key)?.isInvalidated;
    assert.equal(isStale(dashboardKeys.overview()), true);
    assert.equal(isStale(activeCallKey('123')), true);
    assert.equal(isStale(activeCallKey('456')), false);
});
