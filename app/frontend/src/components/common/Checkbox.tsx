import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
export function Checkbox({
    checked,
    onCheckedChange,
    label,
    className,
}: {
    checked: boolean | 'indeterminate';
    onCheckedChange: (value: boolean) => void;
    label?: string;
    className?: string;
}) {
    const selected = checked !== false;
    return (
        <button
            type="button"
            role="checkbox"
            aria-label={label}
            aria-checked={checked === 'indeterminate' ? 'mixed' : checked}
            onClick={() => onCheckedChange(!selected)}
            className={cn(
                'inline-flex size-4 shrink-0 items-center justify-center rounded border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                selected
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-control',
                className
            )}
        >
            {checked === 'indeterminate' ? (
                <Minus aria-hidden="true" className="size-3" />
            ) : (
                checked && <Check aria-hidden="true" className="size-3" />
            )}
        </button>
    );
}
