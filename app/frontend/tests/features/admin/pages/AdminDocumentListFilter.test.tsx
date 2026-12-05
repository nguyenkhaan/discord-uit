import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminDocumentListPage from '@/features/admin/pages/AdminDocumentListPage';
import { documentKeys } from '@/features/documents/document.hooks';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';

test('pending review URL filters out processing and approved submissions', () => {
    const client = new QueryClient();
    const base = {
        slug: 'doc',
        fileName: 'test.pdf',
        description: null,
        collectionSlugs: [],
        tagSlugs: [],
        submittedBy: 'An',
        submittedAt: '2026-12-01T00:00:00Z',
        visibilityStatus: 'HIDDEN',
        sizeBytes: 1,
        aiSuggestedCollectionNames: ['Gợi ý AI'],
    };
    client.setQueryData(documentKeys.adminSubmissions(), [
        {
            ...base,
            submissionId: '1',
            title: 'Đợi duyệt',
            submissionStatus: 'PENDING_REVIEW',
        },
        {
            ...base,
            submissionId: '2',
            title: 'Đang xử lý',
            submissionStatus: 'PENDING_PROCESSING',
        },
        {
            ...base,
            submissionId: '3',
            title: 'Đã công khai',
            submissionStatus: 'APPROVED',
        },
    ]);
    client.setQueryData(taxonomyKeys.adminCollections({ size: 100 }), {
        items: [],
    });
    client.setQueryData(taxonomyKeys.adminTags({ size: 100 }), { items: [] });
    const html = renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter
                initialEntries={['/admin/documents/list?status=PENDING_REVIEW']}
            >
                <AdminDocumentListPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /Đợi duyệt/);
    assert.match(html, /role="tab"[^>]*>Đang xử lý</);
    assert.match(html, /aria-selected="true"[^>]*>Chờ duyệt</);
    assert.match(html, /href="\/admin\/documents\/1"/);
    assert.match(html, /Gợi ý AI/);
    assert.match(html, /table-fixed/);
    assert.match(html, /w-\[27%\]/);
    assert.match(html, /line-clamp-2/);
    assert.doesNotMatch(html, /href="\/admin\/documents\/2"/);
    assert.doesNotMatch(html, /href="\/admin\/documents\/3"/);
});
