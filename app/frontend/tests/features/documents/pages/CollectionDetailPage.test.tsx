import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { documentKeys } from '@/features/documents/document.hooks';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';
import CollectionDetailPage from '@/features/documents/pages/CollectionDetailPage';
it('shows the collection card with stats, sort tabs and document links', () => {
    const q = new QueryClient();
    q.setQueryData(taxonomyKeys.publicCollection('exam'), {
        id: '1',
        name: 'Đề thi',
        slug: 'exam',
        description: 'Mô tả',
        keywords: [],
        tagSlugs: [],
        documentCount: 1,
    });
    q.setQueryData(taxonomyKeys.publicTags({ size: 100 }), { items: [] });
    q.setQueryData(
        documentKeys.publicSearch({ collectionSlug: 'exam', limit: 100, sort: 'newest' }),
        [
            {
                documentId: 'a',
                slug: 'tai-lieu',
                title: 'Tài liệu',
                fileName: 'test.pdf',
                tagSlugs: ['co-dap-an'],
                collectionSlugs: ['exam'],
                pageCount: 2,
                downloadCount: 3,
                uploaderName: 'Người gửi',
            },
        ]
    );
    const html = renderToStaticMarkup(
        <QueryClientProvider client={q}>
            <MemoryRouter initialEntries={['/documents/collections/exam']}>
                <Routes>
                    <Route
                        path="/documents/collections/:slug"
                        element={<CollectionDetailPage />}
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /Đề thi/);
    assert.match(html, /<dd[^>]*>1<\/dd>/);
    assert.match(html, /aria-pressed="true"[^>]*>Mới nhất</);
    assert.match(html, /aria-pressed="false"[^>]*>Tải nhiều</);
    assert.match(html, /href="\/documents\/tai-lieu"/);
    assert.match(html, /aspect-\[3\/4\]/);
});
