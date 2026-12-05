import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import AdminAccountsPage from '@/features/admin/pages/AdminAccountsPage';
import AdminServersPage from '@/features/admin/pages/AdminServersPage';
import { adminAccountKeys } from '@/features/admin/admin-accounts.hooks';
import { AdminServerRow } from '@/features/admin/components/AdminServerRow';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { mockServers } from '@/features/admin/admin.mock';
import { ServerOff } from 'lucide-react';

const auth: AuthContextValue = {
    user: null,
    isAuthenticated: true,
    isInitializing: false,
    isLoggingIn: false,
    login: async () => {},
    logout: async () => {},
    logoutAll: async () => {},
    refreshUser: async () => {},
};

function wrap(node: React.ReactNode, client = new QueryClient()) {
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={client}>
                <MemoryRouter>{node}</MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
}
test('accounts table renders real UserAccount columns and batch post/document counts', () => {
    const client = new QueryClient();
    client.setQueryData(
        adminAccountKeys.list({
            q: undefined,
            role: undefined,
            accountType: undefined,
            status: undefined,
            page: 0,
            size: 20,
        }),
        {
            items: [
                {
                    id: 'u-1',
                    fullName: 'Nguyễn Minh An',
                    email: 'an@gm.uit.edu.vn',
                    avatarUrl: 'https://cdn.example/an.png',
                    systemRole: 'USER',
                    accountType: 'UIT',
                    accountStatus: 'ACTIVE',
                    postCount: 6,
                    documentCount: 4,
                    createdAt: '2026-12-01T08:00:00Z',
                },
            ],
            page: 0,
            size: 20,
            totalElements: 1,
            totalPages: 1,
        }
    );
    const html = wrap(<AdminAccountsPage />, client);
    for (const label of [
        'Họ tên',
        'Loại',
        'Vai trò',
        'Trạng thái',
        'Bài / tài liệu',
        'Ngày tham gia',
        'Nguyễn Minh An',
        'an@gm.uit.edu.vn',
        'Sinh viên UIT',
        'Người dùng',
        'Hoạt động',
        '6 / 4',
    ])
        assert.ok(html.includes(label), label);
});
test('servers table uses the exact design headings', () => {
    const html = wrap(<AdminServersPage />);
    for (const label of [
        'Server',
        'Chủ server',
        'Thành viên',
        'Hoạt động gần nhất',
        'Trạng thái',
    ])
        assert.match(html, new RegExp(`>${label}<`));
    assert.match(html, /aria-selected="true"/);
    assert.match(html, /aria-label="Chi tiết server"/);
    assert.match(html, /Không thể xóa server từ dữ liệu minh họa/);
});
test('server selection is accessible and empty table has empty state', () => {
    const row = wrap(
        <table>
            <tbody>
                <AdminServerRow
                    server={mockServers[0]}
                    selected
                    onSelect={() => {}}
                />
            </tbody>
        </table>
    );
    const empty = wrap(
        <table>
            <tbody>
                <AdminEmptyRow
                    colSpan={5}
                    isFiltering={false}
                    emptyIcon={ServerOff}
                    emptyTitle="Chưa có server nào"
                />
            </tbody>
        </table>
    );
    assert.match(row, /aria-selected="true"/);
    assert.match(empty, /Chưa có server nào/);
});
