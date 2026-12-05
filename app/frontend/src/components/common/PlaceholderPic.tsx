import type { CSSProperties } from 'react';
import { hueFromString } from '@/lib/hue';
import { cn } from '@/lib/utils';
export function PlaceholderPic({
    seed,
    className,
    caption,
    variant = 'image',
    hue,
}: {
    seed: string;
    /** Hue cố định (0–359) thay cho hue suy ra từ `seed`. */
    hue?: number;
    className?: string;
    caption?: string;
    variant?: 'image' | 'server';
}) {
    return (
        <div
            className={cn(
                'relative flex shrink-0 items-center justify-center overflow-hidden bg-[hsl(var(--h)_var(--ph-s)_var(--ph-l))]',
                className
            )}
            style={{ '--h': hue ?? hueFromString(seed) } as CSSProperties}
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 64 48"
                className={cn(
                    'min-w-[14px] max-w-[72px] fill-[hsl(var(--h)_var(--ph-s)_var(--ph-g))]',
                    variant === 'server' ? 'w-[46%]' : 'w-[28%]'
                )}
            >
                <circle cx="46" cy="13" r="6" />
                <path d="M0 48 L20 21 L32 35 L42 25 L64 48Z" />
            </svg>
            {caption && (
                <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-[hsl(var(--h)_30%_var(--ph-c))]">
                    {caption}
                </span>
            )}
        </div>
    );
}
