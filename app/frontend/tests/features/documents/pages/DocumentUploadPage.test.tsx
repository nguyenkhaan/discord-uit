import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { DocumentUploadSteps } from '@/features/documents/components/DocumentUploadSteps';
import DocumentUploadPage from '@/features/documents/pages/DocumentUploadPage';

function renderPage() {
    return renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>
                <DocumentUploadPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('DocumentUploadPage', () => {
    it('labels every field and has no slug field like the design', () => {
        const html = renderPage();
        for (const id of [
            'document-title',
            'document-description',
            'document-file',
        ])
            assert.match(html, new RegExp(`<label[^>]*for="${id}"`));
        assert.doesNotMatch(html, /document-slug/);
        assert.match(html, /aria-describedby="document-description-help"/);
    });

    it('disables submission until a file is selected and cancels back to the library', () => {
        const html = renderPage();
        assert.match(html, /Tải tài liệu lên/);
        assert.match(
            html,
            /<button(?=[^>]*disabled="")(?=[^>]*type="submit")[^>]*>Gửi duyệt<\/button>/
        );
        assert.match(html, /<a[^>]*href="\/documents"[^>]*>Hủy<\/a>/);
    });

    it('shows the two guidance notices', () => {
        const html = renderPage();
        assert.match(html, /Bộ sưu tập và tag do hệ thống gợi ý/);
        assert.match(html, /Không tải lên tài liệu có bản quyền/);
    });
});

describe('DocumentUploadSteps', () => {
    it('renders the four steps in order with the first one current', () => {
        const html = renderToStaticMarkup(
            <DocumentUploadSteps currentStep={1} />
        );
        const order = [
            'Chọn tệp',
            'Thông tin',
            'Kiểm tra tự động',
            'Quản trị viên duyệt',
        ].map((label) => html.indexOf(label));
        assert.ok(order.every((position) => position >= 0));
        assert.deepEqual(
            order,
            [...order].sort((a, b) => a - b)
        );
        assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1);
        assert.match(html, /aria-current="step"[^>]*><span[^>]*>1</);
        assert.doesNotMatch(html, /Đã xong/);
    });

    it('marks finished steps and highlights the current one', () => {
        const html = renderToStaticMarkup(
            <DocumentUploadSteps currentStep={2} />
        );
        assert.match(html, /aria-label="Đã xong"/);
        assert.match(html, /aria-current="step"[^>]*><span[^>]*>2</);
        assert.equal((html.match(/bg-accent/g) ?? []).length, 3);
    });
});
