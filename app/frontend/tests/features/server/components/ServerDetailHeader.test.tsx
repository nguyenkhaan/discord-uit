import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { ServerDetailHeader } from '@/features/server/components/ServerDetailHeader';
import { ServerSidePanel } from '@/features/server/components/ServerSidePanel';

const server = {
    id: '123',
    name: 'Nhóm 7',
    status: 'ACTIVE' as const,
    myRole: 'OWNER' as const,
    memberCount: 8,
    onlineMemberCount: 3,
};

function wrap(node: ReactNode) {
    return renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>{node}</MemoryRouter>
        </QueryClientProvider>
    );
}

test('header shows server name, member count, call link and panel toggle', () => {
    const html = wrap(
        <ServerDetailHeader
            server={server}
            serverId="123"
            isPanelOpen
            onTogglePanel={() => {}}
        />
    );
    assert.match(html, /Nhóm 7/);
    assert.match(html, /8 thành viên · 3 đang online/);
    assert.match(html, /href="\/servers\/123\/call"/);
    assert.match(html, /target="_blank"/);
    assert.match(html, /Bắt đầu cuộc gọi/);
    assert.match(html, /aria-label="Ẩn\/hiện bảng thông tin server"/);
    assert.doesNotMatch(html, /Mời thành viên/);
});

test('side panel shows the owner invite action, settings menu and media block', () => {
    const html = wrap(
        <ServerSidePanel
            server={server}
            members={[
                {
                    userId: 'u1',
                    fullName: 'Minh An',
                    avatarUrl: 'https://cdn.example/an.png',
                    role: 'OWNER',
                    isOwner: true,
                    online: true,
                },
            ]}
            isMembersLoading={false}
            isMembersError={false}
            onRetryMembers={() => {}}
            sharedLinks={[]}
            sharedImages={[]}
            getSenderName={() => ''}
            onInvite={() => {}}
            onClose={() => {}}
        />
    );
    assert.match(html, />Mời</);
    assert.match(html, /aria-label="Cài đặt server"/);
    assert.match(html, /Thành viên · 8/);
    assert.match(html, /Ảnh &amp; tệp/);
    assert.match(html, /0 ảnh/);
    assert.match(html, /data-online/);
    assert.match(html, /src="https:\/\/cdn\.example\/an\.png"/);
});
