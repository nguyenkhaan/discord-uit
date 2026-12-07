import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import LoginPage from '@/features/auth/pages/LoginPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage';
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
function render(child: React.ReactNode, initialEntry = '/') {
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={new QueryClient()}>
                <MemoryRouter initialEntries={[initialEntry]}>
                    {child}
                </MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
}
it('shows login heading, accessible labels and auth links', () => {
    const html = render(<LoginPage />);
    assert.match(html, /Chào mừng trở lại/);
    assert.match(html, /href="\/register"/);
    assert.match(html, /href="\/forgot-password"/);
    assert.match(html, /<label[^>]*for="login-email"/);
    assert.match(html, /<label[^>]*for="login-password"/);
});
it('shows design headings and sign in links on the remaining pages', () => {
    assert.match(render(<RegisterPage />), /Tạo tài khoản<\/h1>/);
    assert.match(render(<RegisterPage />), /href="\/login"/);
    const forgotHtml = render(<ForgotPasswordPage />);
    assert.match(forgotHtml, /Quên mật khẩu<\/h1>/);
    assert.doesNotMatch(forgotHtml, /Liên kết có hiệu lực 30 phút/);
    const resetHtml = render(
        <ResetPasswordPage />,
        '/reset-password?token=real-reset-token'
    );
    assert.match(resetHtml, /Đặt mật khẩu mới<\/h1>/);
    assert.doesNotMatch(resetHtml, /Biến thể: liên kết đã hết hạn/);
    const missingTokenHtml = render(<ResetPasswordPage />, '/reset-password');
    assert.match(missingTokenHtml, /Liên kết đã hết hạn<\/h1>/);
});
