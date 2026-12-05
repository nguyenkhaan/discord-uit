import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminOverviewPage from '@/features/admin/pages/AdminOverviewPage';
import { documentKeys } from '@/features/documents/document.hooks';
import { forumKeys } from '@/features/forum/forum.keys';

test('shows four KPIs and at most four oldest pending documents', () => {
    const client = new QueryClient();
    client.setQueryData(documentKeys.adminSubmissions(), [
        ...[5, 4, 3, 2, 1].map((n) => ({
            submissionId: `${n}`,
            title: `Tài liệu ${n}`,
            fileName: `${n}.pdf`,
            submissionStatus: 'PENDING_REVIEW',
            visibilityStatus: 'HIDDEN',
            submittedAt: `2026-12-0${n}T00:00:00Z`,
        })),
        {
            submissionId: '6',
            title: 'Đã duyệt',
            submissionStatus: 'APPROVED',
            visibilityStatus: 'PUBLIC',
            submittedAt: '2026-01-01T00:00:00Z',
        },
    ]);
    client.setQueryData(forumKeys.adminCounts(), [
        { status: 'PENDING_REVIEW', count: 5 },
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
        'Tài liệu chờ lâu nhất',
    ])
        assert.ok(html.includes(title), title);
    assert.ok(html.indexOf('Tài liệu 1') < html.indexOf('Tài liệu 2'));
    assert.ok(html.indexOf('Tài liệu 2') < html.indexOf('Tài liệu 3'));
    assert.ok(html.indexOf('Tài liệu 3') < html.indexOf('Tài liệu 4'));
    assert.doesNotMatch(html, /Tài liệu 5/);
    assert.doesNotMatch(html, /Đã duyệt/);
});
