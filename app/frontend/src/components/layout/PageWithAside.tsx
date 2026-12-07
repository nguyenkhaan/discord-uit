import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function PageWithAside({
    children,
    aside,
    width = 'feed',
    flush = false,
    asideWidth = 'md',
}: {
    children: ReactNode;
    aside?: ReactNode;
    /** `desktop` mở khung trong ra 1440px cho các trang tài liệu trở đi. */
    width?: 'feed' | 'wide' | 'desktop';
    /** Cột giữa không có padding (vd khung xem tài liệu tràn viền ở U04). */
    flush?: boolean;
    /** `md` = 320px (`.aside`), `lg` = 360px như trang chi tiết tài liệu. */
    asideWidth?: 'md' | 'lg';
}) {
    return (
        <div className="flex min-w-0">
            <div
                className={cn(
                    'min-w-0 flex-1',
                    !flush && 'px-4 py-4 md:px-8 md:py-6'
                )}
            >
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
                <aside
                    className={cn(
                        'hidden shrink-0 flex-col gap-[22px] border-l border-line bg-surface p-5 xl:flex',
                        asideWidth === 'lg' ? 'w-[360px]' : 'w-80'
                    )}
                >
                    {aside}
                </aside>
            )}
        </div>
    );
}
