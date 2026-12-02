import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import type { QuickLink } from '../dashboard.type';
import { toneClasses } from '../dashboard.utils';

/** Ô truy cập nhanh; đang tải thì mô tả hiện skeleton */
export function QuickLinkCard({ title, description, to, icon: Icon, tone, isPending = false }: QuickLink) {
    return (
        <Link
            to={to}
            className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus sm:p-5"
        >
            <span className={cn('grid size-14 shrink-0 place-items-center rounded-xl', toneClasses[tone])}>
                <Icon aria-hidden="true" className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-heading" title={title}>{title}</p>
                {isPending ? (
                    <span aria-hidden="true" className="mt-2 block h-4 w-3/4 animate-pulse rounded bg-surface-subtle" />
                ) : (
                    <p className="mt-1 line-clamp-2 break-words text-sm text-foreground-secondary" title={description}>
                        {description}
                    </p>
                )}
            </div>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
        </Link>
    );
}