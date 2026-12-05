import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { InviteJoinCard } from '@/features/server/components/InviteJoinCard';
import { getInviteStatus } from '@/features/server/server-invite.utils';
it('renders server image, inviter name, description, member count and actions without placeholder cover', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <InviteJoinCard
                invite={{
                    serverId: '1',
                    serverName: 'CLB AI',
                    groupImageUrl: 'https://cdn.example/ai.png',
                    description: 'Nhóm nghiên cứu AI',
                    memberCount: 18,
                    inviterName: 'Nguyễn An',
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
    assert.match(html, /src="https:\/\/cdn\.example\/ai\.png"/);
    assert.match(html, /Nguyễn An đã mời bạn tham gia/);
    assert.match(html, /Nhóm nghiên cứu AI/);
    assert.match(html, /18 thành viên/);
    assert.doesNotMatch(html, /Ảnh bìa server/);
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
