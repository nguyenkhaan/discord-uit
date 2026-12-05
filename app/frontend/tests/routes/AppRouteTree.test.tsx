import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { ThemeProvider } from '@/context/ThemeProvider';
import type { CurrentUser } from '@/features/auth/auth.type';
import { AppRouteTree } from '@/routes/AppRoutes';
import { LEGACY_REDIRECTS, resolveGuestRedirect } from '@/routes/route-guards';
const user: CurrentUser = {
    id: '1',
    fullName: 'User',
    email: 'a@example.com',
    accountType: 'PERSONAL',
    accountStatus: 'ACTIVE',
    systemRole: 'USER',
    emailVerifiedAt: '',
    createdAt: '',
    updatedAt: '',
};
function render(path: string, signedIn: boolean) {
    const auth: AuthContextValue = {
        user: signedIn ? user : null,
        isAuthenticated: signedIn,
        isInitializing: false,
        isLoggingIn: false,
        login: async () => {},
        logout: async () => {},
        logoutAll: async () => {},
        refreshUser: async () => {},
    };
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <ThemeProvider>
                <QueryClientProvider client={new QueryClient()}>
                    <MemoryRouter initialEntries={[path]}>
                        <AppRouteTree />
                    </MemoryRouter>
                </QueryClientProvider>
            </ThemeProvider>
        </AuthContext.Provider>
    );
}
it('defines guest and legacy redirects', () => {
    assert.equal(resolveGuestRedirect(true), '/home');
    assert.equal(resolveGuestRedirect(false), null);
    assert.equal(LEGACY_REDIRECTS['/change-password'], '/settings');
    assert.equal(LEGACY_REDIRECTS['/change-email'], '/settings');
});
it('renders the landing page for guests', () => {
    const html = render('/', false);
    assert.match(html, /UIT Connect/);
    assert.match(html, /href="\/login"/);
});
it('renders settings in the authenticated shell', () => {
    const html = render('/settings', true);
    assert.match(html, /Đổi mật khẩu/);
    assert.match(html, /aria-label="Điều hướng chính"/);
});
it('uses the shell for authenticated 404 pages only', () => {
    const signed = render('/khong-ton-tai', true);
    const guest = render('/khong-ton-tai', false);
    assert.match(signed, /404/);
    assert.match(signed, /aria-label="Điều hướng chính"/);
    assert.match(guest, /404/);
    assert.doesNotMatch(guest, /aria-label="Điều hướng chính"/);
});
