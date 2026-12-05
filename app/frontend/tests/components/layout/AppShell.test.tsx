import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { ThemeProvider } from '@/context/ThemeProvider';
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
it('renders the responsive shell and main navigation', () => {
    const html = renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <ThemeProvider>
                <QueryClientProvider client={new QueryClient()}>
                    <MemoryRouter initialEntries={['/home']}>
                        <AppShell />
                    </MemoryRouter>
                </QueryClientProvider>
            </ThemeProvider>
        </AuthContext.Provider>
    );
    assert.match(html, /overflow-x-clip/);
    assert.doesNotMatch(html, /overflow-x-hidden/);
    assert.match(html, /<header/);
    assert.match(html, /<nav aria-label="Điều hướng chính"/);
    assert.match(html, /id="main-content"/);
    assert.match(html, /Tạo mới/);
    assert.match(html, /aria-label="Đổi giao diện"/);
    assert.match(html, /md:hidden/);
    assert.match(html, /pb-16/);
    let index = -1;
    for (const text of [
        'Trang chủ',
        'Tài liệu',
        'Diễn đàn',
        'Server',
        'Thông báo',
    ]) {
        const next = html.indexOf(text, index + 1);
        assert.ok(next > index);
        index = next;
    }
});
