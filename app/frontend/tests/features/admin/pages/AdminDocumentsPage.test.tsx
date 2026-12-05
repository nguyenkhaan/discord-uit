import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import AdminDocumentsPage from '@/features/admin/pages/AdminDocumentsPage';
import { taxonomyKeys } from '@/features/taxonomy/taxonomy.keys';

function renderPage() {
    const client = new QueryClient();
    client.setQueryData(taxonomyKeys.adminCollections({ page: 0, size: 20, query: '' }), {
        items: [
            {
                id: 'c1',
                name: 'Đề thi',
                slug: 'de-thi',
                description: '',
                keywords: [],
                documentCount: 312,
                classificationCount: 4,
                tagSlugs: ['co-so-du-lieu', 'mang-may-tinh', 'react'],
                updatedAt: '',
            },
        ], totalElements: 22, totalPages: 2,
    });
    client.setQueryData(taxonomyKeys.adminTags({ page: 0, size: 20, query: '' }), {
        items: [
            {
                id: 't1',
                name: 'Cơ sở dữ liệu',
                slug: 'co-so-du-lieu',
                description: '',
                documentCount: 61,
                classificationCount: 3,
                updatedAt: '',
            },
            {
                id: 't2',
                name: 'Mạng máy tính',
                slug: 'mang-may-tinh',
                description: '',
                documentCount: 12,
                classificationCount: 0,
                updatedAt: '',
            },
            {
                id: 't3',
                name: 'Đề cương cũ',
                slug: 'de-cuong-cu',
                description: '',
                documentCount: 0,
                classificationCount: 0,
                updatedAt: '',
            },
        ], totalElements: 21, totalPages: 2,
    });
    client.setQueryData(
        taxonomyKeys.allAdminTags(),
        client.getQueryData<{ items: unknown[] }>(
            taxonomyKeys.adminTags({ page: 0, size: 20, query: '' })
        )?.items
    );
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <AdminDocumentsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('AdminDocumentsPage (M07)', () => {
    it('shows the header actions and both taxonomy cards', () => {
        const html = renderPage();
        assert.match(html, /<h1[^>]*>Collections &amp; tags<\/h1>/);
        assert.match(html, /Quản lý phân loại dùng cho tài liệu và gợi ý AI\./);
        assert.ok(html.indexOf('Thêm tag') < html.indexOf('Thêm collection'));
        assert.match(html, /id="admin-collections-title"[^>]*>Collections</);
        assert.match(html, /id="admin-tags-title"[^>]*>Tags</);
        assert.match(html, /placeholder="Tìm tag…"/);
        assert.match(html, /22 mục · Trang 1\/2/);
        assert.match(html, /21 mục · Trang 1\/2/);
        assert.doesNotMatch(html, /role="tablist"/);
    });

    it('lists collections with tag names, counts and a row menu', () => {
        const html = renderPage();
        assert.match(html, />Đề thi</);
        assert.match(html, />Tag<\/th>/);
        assert.doesNotMatch(html, />Danh mục<\/th>/);
        assert.match(html, /Cơ sở dữ liệu, Mạng máy tính, \+1/);
        assert.match(html, />312</);
        assert.match(html, /aria-label="Thao tác với Đề thi"/);
    });

    it('offers direct delete only for unused tags and omits the removed creator column', () => {
        const html = renderPage();
        assert.match(html, />#de-cuong-cu</);
        assert.equal((html.match(/>Xóa<span/g) ?? []).length, 1);
        assert.match(html, /aria-label="Thao tác với tag co-so-du-lieu"/);
        assert.doesNotMatch(html, />Tạo bởi<\/th>/);
        assert.doesNotMatch(html, />Chưa rõ</);
    });

    it('bounds each taxonomy card to the remaining viewport with independent scrolling', () => {
        const html = renderPage();
        assert.match(html, /xl:h-\[calc\(100dvh-6\.5rem\)\]/);
        assert.equal((html.match(/xl:max-h-full/g) ?? []).length, 2);
        assert.equal((html.match(/overflow-auto overscroll-contain/g) ?? []).length, 2);
    });
});
