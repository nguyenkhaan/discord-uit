import { cn } from '@/lib/utils';
export function Progress({
    value,
    className,
}: {
    value: number;
    className?: string;
}) {
    const progress = Number.isFinite(value)
        ? Math.min(100, Math.max(0, value))
        : 0;
    return (
        <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className={cn(
                'h-1 overflow-hidden rounded-sm bg-raised',
                className
            )}
        >
            <div
                className="h-full bg-accent"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}
