import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/context/auth-context';
import { ThemeContext } from '@/context/theme-context';
import SettingsPage from '@/features/profile/pages/SettingsPage';
import { documentKeys } from '@/features/documents/document.hooks';
import { forumKeys } from '@/features/forum/forum.keys';
import { serverKeys } from '@/features/server/server.keys';

function render(
    tab = 'account',
    overrides: {
        avatarUrl?: string | null;
        coverImageUrl?: string | null;
        submissions?: object[];
        url?: string;
    } = {}
) {
    const client = new QueryClient();
    client.setQueryData(
        documentKeys.mySubmissions(),
        overrides.submissions ?? []
    );
    client.setQueryData(forumKeys.mine(), {
        pages: [{ items: [], totalElements: 0, totalPages: 1 }],
        pageParams: [0],
    });
    client.setQueryData(serverKeys.list(), []);
    const user = {
        id: '1',
        email: 'an@example.com',
        fullName: 'Khả An',
        accountType: 'PERSONAL' as const,
        accountStatus: 'ACTIVE' as const,
        systemRole: 'USER' as const,
        emailVerifiedAt: '2026-01-01T00:00:00Z',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        ...overrides,
    };
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <AuthContext.Provider
                value={{
                    user,
                    isAuthenticated: true,
                    isInitializing: false,
                    isLoggingIn: false,
                    login: async () => {},
                    logout: async () => {},
                    logoutAll: async () => {},
                    refreshUser: async () => {},
                }}
            >
                <ThemeContext.Provider
                    value={{
                        preference: 'system',
                        resolvedTheme: 'light',
                        setPreference: () => {},
                        toggleTheme: () => {},
                    }}
                >
                    <MemoryRouter
                        initialEntries={[
                            overrides.url ?? `/settings?tab=${tab}`,
                        ]}
                    >
                        <SettingsPage />
                    </MemoryRouter>
                </ThemeContext.Provider>
            </AuthContext.Provider>
        </QueryClientProvider>
    );
}
test('shows profile tabs, account forms and theme options', () => {
    const html = render();
    for (const label of [
        'Cài đặt tài khoản',
        'Tài liệu của tôi',
        'Bài viết của tôi',
        'Sáng',
        'Tối',
        'Theo hệ thống',
    ])
        assert.ok(html.includes(label), label);
    assert.match(
        html,
        /aria-selected="true"[^>]*>[^]*?<span[^>]*>Theo hệ thống<\/span><\/button>/
    );
    assert.match(
        html,
        /-mt-\[52px\] flex flex-wrap items-end gap-4 px-4 md:gap-5 md:px-10/
    );
    assert.match(html, /an@example.com/);
    assert.match(html, /aria-label="Đổi ảnh đại diện"/);
    assert.match(html, /Đổi ảnh bìa/);
    assert.doesNotMatch(html, /chưa được hỗ trợ/);
    assert.doesNotMatch(html, /max-w-\[1440px\]/);
});
test('renders uploaded avatar and cover images with delete controls', () => {
    const html = render('account', {
        avatarUrl: 'https://cdn.example/avatar.png',
        coverImageUrl: 'https://cdn.example/cover.png',
    });
    assert.match(html, /src="https:\/\/cdn\.example\/avatar\.png"/);
    assert.match(html, /src="https:\/\/cdn\.example\/cover\.png"/);
    assert.match(html, /h-\[380px\]/);
    assert.match(html, /aria-label="Vị trí ảnh bìa"/);
    assert.match(html, />Trên<\/button>/);
    assert.match(html, />Giữa<\/button>/);
    assert.match(html, />Dưới<\/button>/);
    assert.match(html, /aria-label="Xóa ảnh đại diện"/);
    assert.match(html, /aria-label="Xóa ảnh bìa"/);
});
test('selects posts from URL', () => {
    const html = render('posts');
    assert.match(
        html,
        /aria-selected="true"[^>]*[^<]*>Bài viết của tôi<\/button>/
    );
    assert.match(html, /Chưa có bài viết/);
});

test('highlights submission from submissionId query param in documents tab', () => {
    const html = render('documents', {
        url: '/settings?tab=documents&submissionId=sub-2',
        submissions: [
            {
                submissionId: 'sub-1',
                title: 'Tài liệu 1',
                submissionStatus: 'APPROVED',
                visibilityStatus: 'PUBLIC',
            },
            {
                submissionId: 'sub-2',
                title: 'Tài liệu bị từ chối',
                submissionStatus: 'REJECTED',
                rejectionReason: 'Thiếu trang',
            },
        ],
    });
    assert.match(html, /id="my-submission-sub-2" data-highlighted="true"/);
    assert.match(html, /Tài liệu bị từ chối/);
});
