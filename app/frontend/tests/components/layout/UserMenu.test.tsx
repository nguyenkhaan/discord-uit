import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { UserMenu } from '@/components/layout/UserMenu';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { ThemeProvider } from '@/context/ThemeProvider';
import type { CurrentUser } from '@/features/auth/auth.type';
const user: CurrentUser = {
    id: '1',
    fullName: 'Nguyễn An',
    email: 'a@example.com',
    accountType: 'PERSONAL',
    accountStatus: 'ACTIVE',
    systemRole: 'USER',
    emailVerifiedAt: '',
    createdAt: '',
    updatedAt: '',
};
function render(
    systemRole: CurrentUser['systemRole'],
    avatarUrl?: string | null
) {
    const auth: AuthContextValue = {
        user: { ...user, systemRole, avatarUrl },
        isAuthenticated: true,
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
                <MemoryRouter>
                    <UserMenu onCreateServer={() => {}} />
                </MemoryRouter>
            </ThemeProvider>
        </AuthContext.Provider>
    );
}
it('only offers administration to administrators and retains account actions', () => {
    assert.match(render('ADMIN'), /Trang quản trị/);
    assert.doesNotMatch(render('USER'), /Trang quản trị/);
    for (const text of [
        'Hồ sơ &amp; cài đặt',
        'Đăng xuất',
        'Tạo server',
        'Đổi giao diện',
    ])
        assert.ok(render('USER').includes(text));
    assert.match(
        render('USER', 'https://cdn.example/me.png'),
        /src="https:\/\/cdn\.example\/me\.png"/
    );
});
