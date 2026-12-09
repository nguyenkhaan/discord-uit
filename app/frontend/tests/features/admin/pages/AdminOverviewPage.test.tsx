import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminOverviewPage from '@/features/admin/pages/AdminOverviewPage';
import { adminOverviewKeys } from '@/features/admin/admin-overview.hooks';
import { documentKeys } from '@/features/documents/document.hooks';
import { forumKeys } from '@/features/forum/forum.keys';

test('shows four real KPIs, 7-day registration chart, latest reports and four oldest pending documents', () => {
    const client = new QueryClient();
    client.setQueryData(adminOverviewKeys.all, {
        counts: {
            totalAccounts: 120,
            totalServers: 15,
            totalDocuments: 84,
            pendingReports: 6,
            pendingDocuments: 5,
            pendingForumPosts: 4,
        },
        newAccounts7Days: 12,
        registrationsByDay7d: [
            { date: '2026-11-29', count: 1 },
            { date: '2026-11-30', count: 0 },
            { date: '2026-12-01', count: 2 },
            { date: '2026-12-02', count: 3 },
            { date: '2026-12-03', count: 1 },
            { date: '2026-12-04', count: 2 },
            { date: '2026-12-05', count: 3 },
        ],
        latestPendingReports: [
            {
                id: 'rep-1',
                targetType: 'FORUM_POST',
                targetId: 'post-1',
                reason: 'SPAM',
                reporterName: 'Nguyễn An',
                createdAt: '2026-12-05T08:00:00Z',
            },
        ],
    });
    // Server trả về các tài liệu chờ lâu nhất trước, tối đa 4
    client.setQueryData(
        documentKeys.adminSubmissionList({
            status: 'PENDING_REVIEW',
            q: '',
            collection: '',
            tag: '',
            sort: 'oldest',
            page: 0,
            size: 4,
        }),
        {
            items: [1, 2, 3, 4].map((n) => ({
                submissionId: `${n}`,
                title: `Tài liệu ${n}`,
                fileName: `${n}.pdf`,
                submissionStatus: 'PENDING_REVIEW',
                visibilityStatus: 'HIDDEN',
                submittedAt: `2026-12-0${n}T00:00:00Z`,
            })),
            page: 0,
            size: 4,
            totalElements: 5,
            totalPages: 2,
        }
    );
    client.setQueryData(forumKeys.adminCounts(), [
        { status: 'PENDING_REVIEW', count: 4 },
    ]);
    const html = renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <AdminOverviewPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    for (const title of [
        'Báo cáo chờ xử lý',
        'Tài liệu chờ duyệt',
        'Bài viết chờ duyệt',
        'Tài khoản mới (7 ngày)',
        'Người dùng đăng ký · 7 ngày',
        'Tài liệu chờ lâu nhất',
        'Báo cáo mới nhất',
        'Tổng: 120 tài khoản',
        'Nguyễn An',
        'Spam hoặc quảng cáo',
        '05/12',
    ])
        assert.ok(html.includes(title), title);
    assert.doesNotMatch(html, /Nội dung gửi lên · 14 ngày/);
    assert.ok(html.indexOf('Tài liệu 1') < html.indexOf('Tài liệu 2'));
    assert.ok(html.indexOf('Tài liệu 2') < html.indexOf('Tài liệu 3'));
    assert.ok(html.indexOf('Tài liệu 3') < html.indexOf('Tài liệu 4'));
    assert.doesNotMatch(html, /Tài liệu 5/);
    assert.doesNotMatch(html, /Đã duyệt/);
});
