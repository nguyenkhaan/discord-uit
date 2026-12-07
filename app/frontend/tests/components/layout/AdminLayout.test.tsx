import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import type { CurrentUser } from '@/features/auth/auth.type';
import { ThemeProvider } from '@/context/ThemeProvider';
import { AdminLayout } from '@/features/admin/components/AdminLayout';

const baseUser: CurrentUser = {
    id: 'user-id',
    email: 'user@example.com',
    fullName: 'Test User',
    accountType: 'PERSONAL',
    accountStatus: 'ACTIVE',
    systemRole: 'USER',
    emailVerifiedAt: '2026-01-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
};

const authContextValue: AuthContextValue = {
    user: baseUser,
    isAuthenticated: true,
    isInitializing: false,
    isLoggingIn: false,
    login: async () => undefined,
    logout: async () => undefined,
    logoutAll: async () => undefined,
    refreshUser: async () => undefined,
};

function renderLayout(user: CurrentUser, path = '/admin') {
    const queryClient = new QueryClient();

    return renderToStaticMarkup(
        <AuthContext.Provider value={{ ...authContextValue, user }}>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <MemoryRouter initialEntries={[path]}>
                        <AdminLayout />
                    </MemoryRouter>
                </ThemeProvider>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
}

describe('AdminLayout', () => {
    it('does not render the admin shell for a non-admin user', () => {
        const markup = renderLayout(baseUser);

        assert.doesNotMatch(markup, /Mở menu quản trị/);
        assert.doesNotMatch(markup, /Khu vực quản trị/);
    });
});

it('renders grouped navigation and link back to the app for administrators', () => {
    const markup = renderLayout({ ...baseUser, systemRole: 'ADMIN' });
    const labels = [
        'Tổng quan',
        'Kiểm duyệt',
        'Nội dung',
        'Cộng đồng',
        'Cài đặt',
    ];
    let cursor = 0;
    for (const label of labels) {
        const next = markup.indexOf(label, cursor);
        assert.ok(next >= cursor, label);
        cursor = next + label.length;
    }
    assert.match(markup, /overflow-x-clip/);
    assert.doesNotMatch(markup, /overflow-x-hidden/);
    assert.match(markup, /href="\/home"[^>]*>[^]*?Về ứng dụng/);
    assert.match(markup, /Admin Console/);
});

it('uses full width without horizontal padding on the reports page', () => {
    const markup = renderLayout(
        { ...baseUser, systemRole: 'ADMIN' },
        '/admin/reports'
    );
    const main = markup.match(/<main[^>]*id="admin-content"[^>]*>/)?.[0] ?? '';
    assert.match(main, /px-0/);
    assert.doesNotMatch(main, /max-w-\[1440px\]/);
});
