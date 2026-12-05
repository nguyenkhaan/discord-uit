import { Link } from 'react-router-dom';

import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import {
    documentFileType,
    formatFileSize,
} from '@/features/documents/document.format';
import type { PublicDocument } from '@/features/documents/document.type';

/** Một dòng tài liệu ở chế độ danh sách của thư viện (U02). */
export function DocumentListItem({ document }: { document: PublicDocument }) {
    const meta = [
        documentFileType(document.fileName),
        formatFileSize(document.sizeBytes),
        document.pageCount != null ? `${document.pageCount} trang` : '',
        document.uploaderName ? `Người chia sẻ: ${document.uploaderName}` : '',
        ...document.tagSlugs.slice(0, 3).map((tag) => `#${tag}`),
    ].filter(Boolean);

    return (
        <Link
            to={`/documents/${document.slug}`}
            className="flex items-center gap-4 rounded-xl px-3 py-3 transition-[background,box-shadow] hover:bg-surface hover:shadow-e1 focus-visible:outline-2 focus-visible:outline-accent"
        >
            <DocumentThumb
                fileName={document.fileName}
                title={document.title}
                label=""
                className="w-12"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-body font-semibold text-strong">
                    {document.title}
                </span>
                {document.description && (
                    <span className="line-clamp-1 text-label text-muted">
                        {document.description}
                    </span>
                )}
                <span className="truncate text-caption text-faint">
                    {meta.join(' · ')}
                </span>
            </span>
        </Link>
    );
}
