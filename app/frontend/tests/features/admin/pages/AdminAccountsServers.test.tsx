import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import AdminAccountsPage from '@/features/admin/pages/AdminAccountsPage';
import AdminServersPage from '@/features/admin/pages/AdminServersPage';
import { adminAccountKeys } from '@/features/admin/admin-accounts.hooks';
import { adminServerKeys } from '@/features/admin/admin-servers.hooks';
import { AdminServerRow } from '@/features/admin/components/AdminServerRow';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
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
test('accounts table renders real UserAccount columns, batch counts and 10-per-page pagination', () => {
    const client = new QueryClient();
    client.setQueryData(
        adminAccountKeys.list({
            q: undefined,
            role: undefined,
            accountType: undefined,
            status: undefined,
            page: 0,
            size: 10,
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
            size: 10,
            totalElements: 25,
            totalPages: 3,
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
        'Hiển thị 1 - 10 của 25 người dùng',
        'Trang 3',
    ])
        assert.ok(html.includes(label), label);
});
test('servers table renders real API rows, detail panel and lock/delete actions', () => {
    const client = new QueryClient();
    const realServer = {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'SE347 Study',
        description: 'Nhóm học tập thực tế',
        groupImageUrl: 'https://cdn.example/s1.png',
        ownerUserId: 'u-1',
        ownerName: 'Nguyễn An',
        ownerAvatarUrl: 'https://cdn.example/an.png',
        memberCount: 24,
        status: 'ACTIVE' as const,
        createdAt: '2026-12-01T08:00:00Z',
    };
    client.setQueryData(
        adminServerKeys.list({
            q: undefined,
            status: undefined,
            sort: 'MOST_MEMBERS',
            page: 0,
            size: 20,
        }),
        {
            items: [realServer],
            page: 0,
            size: 20,
            totalElements: 1,
            totalPages: 1,
        }
    );
    const html = wrap(<AdminServersPage />, client);
    for (const label of [
        'Server',
        'Chủ server',
        'Thành viên',
        'Trạng thái',
        'SE347 Study',
        'Nguyễn An',
        'Khóa server',
        'Xóa server',
    ])
        assert.ok(html.includes(label), label);
    assert.match(html, /aria-selected="true"/);
    assert.match(html, /aria-label="Chi tiết server"/);
    assert.doesNotMatch(html, /Hoạt động gần nhất/);
    assert.doesNotMatch(html, /Không thể xóa server từ dữ liệu minh họa/);
});
test('server selection is accessible and empty table has empty state', () => {
    const row = wrap(
        <table>
            <tbody>
                <AdminServerRow
                    server={{
                        id: '11111111-1111-1111-1111-111111111111',
                        name: 'SE347 Study',
                        description: null,
                        groupImageUrl: null,
                        ownerUserId: 'u-1',
                        ownerName: 'Nguyễn An',
                        ownerAvatarUrl: null,
                        memberCount: 10,
                        status: 'ACTIVE',
                        createdAt: '2026-12-01T08:00:00Z',
                    }}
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
                    colSpan={4}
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
