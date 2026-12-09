import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { activeCallKey } from '@/features/call/hooks/useActiveCall';
import { chatKeys } from '@/features/chat/chat.keys';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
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

test('header and side panel display live call participant count and duration', () => {
    const startedAt = new Date(Date.now() - 65_000).toISOString();
    const queryClient = new QueryClient();
    queryClient.setQueryData(dashboardKeys.overview(), {
        callingServerIds: ['123'],
        recentActivities: [],
        onlinePeople: [],
        activeCalls: [
            {
                callSessionId: 'c1',
                serverId: '123',
                startedAt,
                participantCount: 4,
            },
        ],
    });
    queryClient.setQueryData(activeCallKey('123'), {
        callSessionId: 'c1',
        startedAt,
        coordinatorUserId: 'u1',
        coordinatorFullName: 'Minh An',
        participantCount: 4,
        maxParticipants: 30,
        activeScreenSharerUserId: null,
        participants: [
            {
                userId: 'u1',
                fullName: 'Minh An',
                avatarUrl: 'https://cdn.example/an.png',
            },
        ],
    });
    const html = renderToStaticMarkup(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <ServerDetailHeader
                    server={server}
                    serverId="123"
                    isPanelOpen
                    onTogglePanel={() => {}}
                />
                <ServerSidePanel
                    server={server}
                    members={[]}
                    isMembersLoading={false}
                    isMembersError={false}
                    onRetryMembers={() => {}}
                    sharedLinks={[]}
                    sharedImages={[]}
                    getSenderName={() => ''}
                    onInvite={() => {}}
                    onClose={() => {}}
                />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /Đang gọi · 4 người · 01:0/);
    assert.match(html, /4 người đang gọi · 01:0/);
    assert.match(html, /src="https:\/\/cdn\.example\/an\.png"/);
});

test('header enables chat search and side panel displays full-history media summary', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(chatKeys.mediaSummary('123'), {
        imageCount: 9,
        fileCount: 4,
        linkCount: 6,
    });
    const html = renderToStaticMarkup(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <ServerDetailHeader
                    server={server}
                    serverId="123"
                    isPanelOpen
                    onTogglePanel={() => {}}
                />
                <ServerSidePanel
                    server={server}
                    members={[]}
                    isMembersLoading={false}
                    isMembersError={false}
                    onRetryMembers={() => {}}
                    sharedLinks={[]}
                    sharedImages={[]}
                    getSenderName={() => ''}
                    onInvite={() => {}}
                    onClose={() => {}}
                />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /aria-label="Tìm trong cuộc trò chuyện"/);
    assert.doesNotMatch(html, /Tìm trong cuộc trò chuyện \(sắp có\)/);
    assert.match(html, /9 ảnh/);
    assert.match(html, /4 tệp/);
    assert.match(html, /6 link/);
});

test('header switches the call button to a live join state while a call runs', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(dashboardKeys.overview(), {
        callingServerIds: ['123'],
        recentActivities: [],
        onlinePeople: [],
        activeCalls: [],
    });
    const html = renderToStaticMarkup(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <ServerDetailHeader
                    server={server}
                    serverId="123"
                    isPanelOpen
                    onTogglePanel={() => {}}
                />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, />Đang gọi</);
    assert.match(html, />Tham gia</);
    assert.match(
        html,
        /aria-label="Tham gia cuộc gọi đang diễn ra · Đang gọi"/
    );
    assert.match(html, /lp-live-dot/);
    assert.doesNotMatch(html, /Bắt đầu cuộc gọi/);
});

test('header keeps the idle start-call button when no call runs', () => {
    const html = wrap(
        <ServerDetailHeader
            server={server}
            serverId="123"
            isPanelOpen
            onTogglePanel={() => {}}
        />
    );
    assert.match(html, /Bắt đầu cuộc gọi/);
    assert.match(html, />Gọi</);
    assert.doesNotMatch(html, /lp-live-dot/);
    assert.doesNotMatch(html, /Đang gọi/);
});
