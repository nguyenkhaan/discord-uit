import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import ServerListPage from '@/features/server/pages/ServerListPage';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
import { serverKeys } from '@/features/server/server.keys';

function render(
    query = '',
    servers: object[] = [
        { id: 'one', name: 'SE347', memberCount: 8 },
        { id: 'two', name: 'Câu lạc bộ AI' },
    ],
    invites: object[] = []
) {
    const client = new QueryClient();
    client.setQueryData(dashboardKeys.overview(), {
        callingServerIds: ['one'],
    });
    client.setQueryData(serverKeys.list(), servers);
    client.setQueryData(serverKeys.myInvites(), invites);
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[`/servers${query}`]}>
                <ServerListPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

test('filters cards by URL search and links to the server', () => {
    const html = render('?q=se');
    assert.match(html, /placeholder="Lọc theo tên…"/);
    assert.match(html, /aria-label="Lọc theo tên/);
    assert.match(html, /href="\/servers\/one"/);
    assert.doesNotMatch(html, /Câu lạc bộ AI/);
    assert.match(html, /LIVE/);
    assert.match(html, /href="\/servers\/one\/call"/);
});

test('shows pending invitation actions with server image and member count', () => {
    const html = render(
        '',
        [
            {
                id: 'one',
                name: 'SE347',
                memberCount: 8,
                memberPreviews: [
                    {
                        userId: 'u1',
                        fullName: 'An',
                        avatarUrl: 'https://cdn.example/an.png',
                    },
                ],
            },
        ],
        [
            {
                inviteId: 'invite-1',
                serverName: 'Nhóm ôn thi',
                groupImageUrl: 'https://cdn.example/group.png',
                memberCount: 12,
                invitedBy: 'An',
                status: 'PENDING',
            },
        ]
    );
    assert.match(html, /Nhóm ôn thi/);
    assert.match(html, /src="https:\/\/cdn\.example\/group\.png"/);
    assert.match(html, /12 thành viên/);
    assert.match(html, /src="https:\/\/cdn\.example\/an\.png"/);
    assert.match(html, /Chấp nhận/);
    assert.match(html, /Từ chối/);
});

test('shows an empty state with a create action', () => {
    const html = render('', []);
    assert.match(html, /Chưa có server/);
    assert.match(html, /Tạo server/);
});

test('shows active call participant count and duration on live server card', () => {
    const startedAt = new Date(Date.now() - 125_000).toISOString();
    const client = new QueryClient();
    client.setQueryData(dashboardKeys.overview(), {
        callingServerIds: ['one'],
        activeCalls: [
            {
                callSessionId: 'call-1',
                serverId: 'one',
                startedAt,
                participantCount: 3,
            },
        ],
    });
    client.setQueryData(serverKeys.list(), [
        { id: 'one', name: 'SE347', memberCount: 8 },
    ]);
    client.setQueryData(serverKeys.myInvites(), []);
    const html = renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/servers']}>
                <ServerListPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /LIVE · 3 người · 02:0/);
});
