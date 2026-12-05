import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import type { TaxonomyCollection } from '@/features/taxonomy/taxonomy.type';
export function CollectionCard({
    collection,
}: {
    collection: TaxonomyCollection;
}) {
    return (
        <Link
            to={`/documents/collections/${collection.slug}`}
            className="group overflow-hidden rounded-xl border border-card bg-surface shadow-e1 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-e2 focus-visible:outline-2 focus-visible:outline-accent"
        >
            <PlaceholderPic
                seed={collection.slug}
                className="h-[92px] w-full"
            />
            <span className="flex items-center gap-2 px-3 py-2.5">
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-strong">
                        {collection.name}
                    </span>
                    <span className="block text-caption text-faint">
                        {collection.documentCount} tài liệu
                    </span>
                </span>
                <ChevronRight
                    aria-hidden="true"
                    size={16}
                    className="text-muted"
                />
            </span>
        </Link>
    );
}
