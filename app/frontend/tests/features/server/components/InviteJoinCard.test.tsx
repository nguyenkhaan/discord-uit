import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { InviteJoinCard } from '@/features/server/components/InviteJoinCard';
import { getInviteStatus } from '@/features/server/server-invite.utils';
it('renders the invite name and both actions', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <InviteJoinCard
                invite={{
                    serverId: '1',
                    serverName: 'CLB AI',
                    status: 'PENDING',
                    maxUses: 10,
                    useCount: 1,
                }}
                isJoining={false}
                onJoin={() => {}}
            />
        </MemoryRouter>
    );
    assert.match(html, /CLB AI/);
    assert.match(html, /Tham gia server/);
    assert.match(html, /href="\/home"/);
});
it('maps expired, revoked and already member states', () => {
    assert.equal(getInviteStatus({ status: 'EXPIRED' }), 'expired');
    assert.equal(getInviteStatus({ status: 'REVOKED' }), 'revoked');
    assert.equal(
        getInviteStatus({ status: 'PENDING', maxUses: 1, useCount: 0 }, 409),
        'member'
    );
});
