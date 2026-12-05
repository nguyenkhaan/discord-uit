import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminReportsPage from '@/features/admin/pages/AdminReportsPage';
import { reportKeys } from '@/features/report/report.hooks';

test('shows real report list tabs, evidence snapshot, duplicate count and moderation actions', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
        reportKeys.list({
            status: 'OPEN',
            q: undefined,
            page: 0,
            size: 20,
        }),
        {
            items: [
                {
                    id: 'rep-12345678',
                    targetType: 'FORUM_POST',
                    targetId: 'post-1',
                    reason: 'SPAM',
                    description: 'Bài viết quảng cáo',
                    status: 'OPEN',
                    resolution: null,
                    reporterUserId: 'u-rep',
                    reporterName: 'Nguyễn An',
                    reporterAvatarUrl: 'https://cdn.example/an.png',
                    duplicateCount: 3,
                    evidence: {
                        title: 'Quảng cáo khóa học',
                        excerpt: 'Nội dung trích đoạn chụp lúc báo cáo',
                        authorDisplayName: 'Ẩn danh',
                        anonymous: true,
                        authorUserId: null,
                    },
                    createdAt: '2026-12-05T10:00:00Z',
                    resolvedAt: null,
                },
            ],
            page: 0,
            size: 20,
            totalElements: 1,
            totalPages: 1,
            openCount: 1,
        }
    );

    const html = renderToStaticMarkup(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <AdminReportsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    for (const label of [
        'Báo cáo vi phạm',
        'Tìm báo cáo, tiêu đề, người dùng…',
        'Chờ xử lý',
        'Đang xem xét',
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
        'Xem danh tính',
        'Nguyễn An',
        'Quảng cáo khóa học',
        'Nội dung trích đoạn chụp lúc báo cáo',
        '3 báo cáo',
    ])
        assert.ok(html.includes(label), label);
    assert.match(html, /src="https:\/\/cdn\.example\/an\.png"/);
    assert.match(html, /<time[^>]*dateTime=/);
    assert.match(html, /aria-current="true"/);
});
