import { Link } from 'react-router-dom';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import type { PublicDocument } from '@/features/documents/document.type';
export function DocumentCard({ document }: { document: PublicDocument }) {
    return (
        <Link
            to={`/documents/${document.slug}`}
            className="group flex min-w-0 flex-col gap-2 focus-visible:outline-2 focus-visible:outline-accent"
        >
            <DocumentThumb
                fileName={document.fileName}
                className="transition-shadow group-hover:shadow-e2"
            />
            <span className="line-clamp-2 text-label leading-[1.35] font-semibold text-strong">
                {document.title}
            </span>
        </Link>
    );
}
