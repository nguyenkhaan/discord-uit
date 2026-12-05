import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
    return (
        <kbd
            className={cn(
                'rounded border border-line px-[5px] py-px font-mono text-[11px] text-faint',
                className
            )}
            {...props}
        />
    );
}
