import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { forumKeys } from '@/features/forum/forum.keys';
import { serverKeys } from '@/features/server/server.keys';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
import { documentKeys } from '@/features/documents/document.hooks';
import HomePage from '@/features/dashboard/pages/HomePage';
const auth: AuthContextValue = {
    user: null,
    isAuthenticated: false,
    isInitializing: false,
    isLoggingIn: false,
    login: async () => {},
    logout: async () => {},
    logoutAll: async () => {},
    refreshUser: async () => {},
};
function render(posts: object[], onlinePeople: object[] = []) {
    const q = new QueryClient();
    q.setQueryData(serverKeys.list(), []);
    q.setQueryData(dashboardKeys.overview(), {
        callingServerIds: [],
        onlinePeople,
    });
    q.setQueryData(forumKeys.list({ q: '', topics: [], sort: 'NEWEST' }), {
        pages: [{ items: posts }],
        pageParams: [0],
    });
    q.setQueryData(documentKeys.mySubmissions(), []);
    q.setQueryData(documentKeys.publicSearch({ limit: 4 }), []);
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={q}>
                <MemoryRouter>
                    <HomePage />
                </MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
}
it('shows feed links and sidebar sections', () => {
    const html = render([{ id: 'abc', title: 'Bài viết dài' }]);
    assert.doesNotMatch(html, /Tiếp tục xem/);
    assert.doesNotMatch(html, /Lưu bài viết/);
    assert.match(html, /Nội dung của tôi/);
    assert.match(html, /href="\/forum\/abc"/);
    assert.match(html, /line-clamp-2/);
});
it('shows an empty feed state', () => {
    assert.match(render([]), /Chưa có bài viết/);
});
it('shows online peers with green status dots in the stories row', () => {
    const html = render([], [
        {
            userId: 'u2',
            fullName: 'Trần Bình',
            avatarUrl: 'https://cdn.example/binh.png',
            online: true,
        },
    ]);
    assert.match(html, /Trần Bình/);
    assert.match(html, /src="https:\/\/cdn\.example\/binh\.png"/);
    assert.match(html, /data-online/);
});

it('shows live call participant count and duration in the aside card', () => {
    const startedAt = new Date(Date.now() - 185_000).toISOString();
    const q = new QueryClient();
    q.setQueryData(serverKeys.list(), [
        { id: 's1', name: 'Nhóm Đồ Án', status: 'ACTIVE' },
    ]);
    q.setQueryData(dashboardKeys.overview(), {
        callingServerIds: ['s1'],
        recentActivities: [],
        onlinePeople: [],
        activeCalls: [
            {
                callSessionId: 'c1',
                serverId: 's1',
                startedAt,
                participantCount: 5,
            },
        ],
    });
    q.setQueryData(forumKeys.list({ q: '', topics: [], sort: 'NEWEST' }), {
        pages: [{ items: [] }],
        pageParams: [0],
    });
    q.setQueryData(documentKeys.mySubmissions(), []);
    q.setQueryData(documentKeys.publicSearch({ limit: 4 }), []);
    const html = renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={q}>
                <MemoryRouter>
                    <HomePage />
                </MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
    assert.match(html, /Nhóm Đồ Án/);
    assert.match(html, /5 người đang gọi · 03:0/);
});
