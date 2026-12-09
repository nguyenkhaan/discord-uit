import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AdminDocumentListPage from '@/features/admin/pages/AdminDocumentListPage';
import { documentKeys } from '@/features/documents/document.hooks';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';

test('pending review URL requests that tab from the server and shows tab counts', () => {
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
    // Server đã lọc theo tab nên trang chỉ chứa tài liệu chờ duyệt
    client.setQueryData(
        documentKeys.adminSubmissionList({
            status: 'PENDING_REVIEW',
            q: '',
            collection: '',
            tag: '',
            sort: 'newest',
            page: 0,
            size: 8,
        }),
        {
            items: [
                {
                    ...base,
                    submissionId: '1',
                    title: 'Đợi duyệt',
                    submissionStatus: 'PENDING_REVIEW',
                },
            ],
            page: 0,
            size: 8,
            totalElements: 1,
            totalPages: 1,
        }
    );
    client.setQueryData(documentKeys.adminSubmissionCounts(), {
        all: 3,
        pendingProcessing: 1,
        pendingReview: 1,
        approved: 1,
        rejected: 0,
        removed: 0,
    });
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
    assert.match(html, /aria-selected="false"[^>]*>Tất cả<span[^>]*>3<\/span>/);
});
