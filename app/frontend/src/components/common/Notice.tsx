import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
const tones = {
    pos: 'bg-pos-bg text-pos',
    neg: 'bg-neg-bg text-neg',
    warn: 'bg-warn-bg text-warn',
    info: 'bg-raised text-muted',
};
export function Notice({
    tone,
    icon,
    children,
    className,
}: {
    tone: keyof typeof tones;
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            role={tone === 'neg' ? 'alert' : 'status'}
            className={cn(
                'flex gap-2.5 rounded-md border border-transparent px-3 py-2.5 text-label',
                tones[tone],
                className
            )}
        >
            {icon}
            {children}
        </div>
    );
}
