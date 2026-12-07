import type { ButtonHTMLAttributes, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
type Props = { selected?: boolean } & (
    ButtonHTMLAttributes<HTMLButtonElement> | HTMLAttributes<HTMLSpanElement>
);
export function Chip({ selected = false, className, ...props }: Props) {
    const classes = cn(
        'inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-caption transition-colors',
        selected
            ? 'border-accent bg-accent text-on-accent'
            : 'border-line bg-surface text-muted',
        className
    );
    if (props.onClick)
        return (
            <button
                type="button"
                aria-pressed={selected}
                {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
                className={cn(
                    classes,
                    'cursor-pointer focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
                    selected ? 'hover:bg-accent-hover' : 'hover:bg-hovered'
                )}
            />
        );
    return (
        <span
            {...(props as HTMLAttributes<HTMLSpanElement>)}
            className={classes}
        />
    );
}
