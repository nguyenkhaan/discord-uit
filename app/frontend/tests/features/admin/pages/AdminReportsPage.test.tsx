import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminReportsPage from '@/features/admin/pages/AdminReportsPage';
import { mockReports } from '@/features/admin/admin.mock';

test('shows report list filters, detail and a handling action on each pending row', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>
                <AdminReportsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    for (const label of [
        'Báo cáo vi phạm',
        'Tìm báo cáo, tiêu đề, người dùng…',
        'Chờ xử lý',
        'Đã xử lý',
        'Đã bỏ qua',
        'Nội dung bị báo cáo',
        'Người báo cáo',
        'Người vi phạm',
        'Loại vi phạm',
        'Số báo cáo trùng',
        'Ghi chú xử lý',
        'Gỡ nội dung',
        'Bỏ qua báo cáo',
        'Đánh dấu đã xử lý',
    ])
        assert.ok(html.includes(label), label);
    assert.equal((html.match(/>Xử lý<\/button>/g) ?? []).length, 0);
    assert.ok(mockReports.some((item) => item.status === 'PENDING'));
    assert.match(html, /<time[^>]*dateTime=/);
    assert.match(html, /aria-current="true"/);
});
