import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import NotFound from '@/pages/NotFound';

test('shows the 404 design and links to home and documents', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <NotFound />
        </MemoryRouter>
    );
    assert.match(html, /404/);
    assert.match(html, /Không tìm thấy trang này/);
    assert.match(html, /Hình minh hoạ 404/);
    assert.match(html, /href="\/home"/);
    assert.match(html, /href="\/documents"/);
});
