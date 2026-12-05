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
    assert.match(html, /aria-label="Tìm kiếm tài liệu"/);
    assert.match(html, /aria-label="Hồ sơ &amp; cài đặt"/);
    assert.match(html, /aria-label="Mở bộ lọc nâng cao"/);
});

it('shows active URL tag and collection filters as visible chips', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter
                initialEntries={['/documents?tag=de-thi&collection=cs106']}
            >
                <DocumentsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
    assert.match(html, /aria-pressed="true"[^>]*>#de-thi</);
    assert.match(html, /aria-pressed="true"[^>]*>cs106/);
});
