import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminAccountsPage from '@/features/admin/pages/AdminAccountsPage';
import AdminServersPage from '@/features/admin/pages/AdminServersPage';
import { AdminServerRow } from '@/features/admin/components/AdminServerRow';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { mockServers } from '@/features/admin/admin.mock';
import { ServerOff } from 'lucide-react';

function wrap(node: React.ReactNode) {
    return renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>{node}</MemoryRouter>
        </QueryClientProvider>
    );
}
test('accounts table uses the exact design headings', () => {
    const html = wrap(<AdminAccountsPage />);
    for (const label of [
        'Họ tên',
        'MSSV',
        'Loại',
        'Vai trò',
        'Trạng thái',
        'Bài / tài liệu',
        'Ngày tham gia',
    ])
        assert.match(html, new RegExp(`>${label}<`));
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
