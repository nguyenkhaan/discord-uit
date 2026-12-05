import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { documentKeys } from '@/features/documents/document.hooks';
import PublicDocumentDetailPage from '@/features/documents/pages/PublicDocumentDetailPage';
it('shows document title, download action, and prefixed tags', () => {
    const client = new QueryClient();
    client.setQueryData(documentKeys.publicDocument('test'), {
        documentId: '1',
        slug: 'test',
        title: 'Đề thi',
        fileName: 'exam.pdf',
        sizeBytes: 100,
        description: '',
        tagSlugs: ['sql'],
        collectionSlugs: [],
        publishedAt: null,
        pageCount: 2,
        downloadCount: 3,
        uploaderName: 'Người gửi',
    });
    client.setQueryData(
        documentKeys.publicDocumentFile('test'),
        new Blob(['pdf'], { type: 'application/pdf' })
    );
    const html = renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/documents/test']}>
                <Routes>
                    <Route
                        path="/documents/:slug"
                        element={<PublicDocumentDetailPage />}
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /Đề thi/);
    assert.match(html, /Tải tài liệu/);
    assert.match(html, /href="\/documents"[^>]*>Tài liệu</);
    assert.match(html, /aria-label="Xem toàn màn hình"/);
    assert.doesNotMatch(html, /Lưu tài liệu/);
    assert.match(html, /#sql/);
    assert.match(html, /Số trang/);
    assert.match(html, /Người gửi/);
});
