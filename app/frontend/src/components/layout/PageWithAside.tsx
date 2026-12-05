import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function PageWithAside({
    children,
    aside,
    width = 'feed',
}: {
    children: ReactNode;
    aside?: ReactNode;
    /** `desktop` mở khung trong ra 1440px cho các trang tài liệu trở đi. */
    width?: 'feed' | 'wide' | 'desktop';
}) {
    return (
        <div className="flex min-w-0">
            <div className="min-w-0 flex-1 px-4 py-4 md:px-8 md:py-6">
                <div
                    className={cn(
                        'mx-auto',
                        width === 'desktop'
                            ? 'max-w-[1440px]'
                            : 'max-w-[1200px]'
                    )}
                    data-width={width}
                >
                    {children}
                </div>
            </div>
            {aside && (
                <aside className="hidden w-80 shrink-0 flex-col gap-[22px] border-l border-line bg-surface p-5 xl:flex">
                    {aside}
                </aside>
            )}
        </div>
    );
}
