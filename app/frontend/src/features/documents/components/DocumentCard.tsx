import { Link } from 'react-router-dom';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import type { PublicDocument } from '@/features/documents/document.type';
export function DocumentCard({ document }: { document: PublicDocument }) {
    return (
        <Link
            to={`/documents/${document.slug}`}
            className="group flex min-w-0 flex-col gap-2 rounded-lg transition-transform duration-200 hover:-translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none"
        >
            <DocumentThumb
                fileName={document.fileName}
                title={document.title}
                className="transition-shadow group-hover:shadow-e2"
            />
            <span className="line-clamp-2 text-label leading-[1.35] font-semibold text-strong">
                {document.title}
            </span>
            {document.uploaderName && <span className="text-caption text-muted">Người chia sẻ: {document.uploaderName}</span>}
            {document.pageCount != null && <span className="text-caption text-muted">{document.pageCount} trang</span>}
        </Link>
    );
}
