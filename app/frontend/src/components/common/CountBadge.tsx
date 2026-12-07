import { cn } from '@/lib/utils';
export function CountBadge({
    count,
    tone = 'accent',
    max = 99,
    className,
}: {
    count: number;
    tone?: 'accent' | 'neutral';
    max?: number;
    className?: string;
}) {
    if (count <= 0) return null;
    return (
        <span
            className={cn(
                'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-[5px] text-[11px] font-semibold',
                tone === 'accent'
                    ? 'bg-accent text-on-accent'
                    : 'bg-raised text-muted',
                className
            )}
        >
            {count > max ? `${max}+` : count}
        </span>
    );
}
