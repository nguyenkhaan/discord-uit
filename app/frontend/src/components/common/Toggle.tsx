import { cn } from '@/lib/utils';
export function Toggle({
    checked,
    onCheckedChange,
    label,
    className,
}: {
    checked: boolean;
    onCheckedChange: (value: boolean) => void;
    label: string;
    className?: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-label={label}
            aria-checked={checked}
            onClick={() => onCheckedChange(!checked)}
            className={cn(
                'relative h-5 w-[34px] shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent after:absolute after:top-[3px] after:size-3.5 after:rounded-full after:bg-on-accent after:shadow-e1 after:transition-[left]',
                checked
                    ? 'bg-accent after:left-[17px]'
                    : 'bg-control after:left-[3px]',
                className
            )}
        />
    );
}
