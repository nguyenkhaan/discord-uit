import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import DocumentsPage from '@/features/documents/pages/DocumentsPage';
it('uses the header search query in the document search field', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter initialEntries={['/documents?q=abc']}>
                <DocumentsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /value="abc"/);
});
