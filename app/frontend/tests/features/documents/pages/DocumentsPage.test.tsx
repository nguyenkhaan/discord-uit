import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { DocumentCard } from '@/features/documents/components/DocumentCard';
import { Chip } from '@/components/common/Chip';
it('renders selected filter state and document links', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <Chip selected onClick={() => {}}>
                PDF
            </Chip>
            <DocumentCard
                document={{
                    documentId: '1',
                    slug: 'test',
                    title: 'Tài liệu',
                    description: null,
                    fileName: 'test.pdf',
                    mimeType: 'application/pdf',
                    sizeBytes: 1,
                    collectionSlugs: [],
                    tagSlugs: [],
                    publishedAt: null,
        pageCount: null,
        downloadCount: 0,
        uploaderName: null,
                }}
            />
        </MemoryRouter>
    );
    assert.match(html, /aria-pressed="true"/);
    assert.match(html, /href="\/documents\/test"/);
});
