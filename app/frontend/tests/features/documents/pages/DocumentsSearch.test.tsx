import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import DocumentsPage from '@/features/documents/pages/DocumentsPage';
it('shows the header search query as an active result filter', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter initialEntries={['/documents?q=abc']}>
                <DocumentsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /Kết quả cho “<span[^>]*>abc<\/span>”/);
    assert.match(html, /aria-label="Xoá từ khoá tìm kiếm"/);
    assert.doesNotMatch(html, /id="document-search"/);
});
