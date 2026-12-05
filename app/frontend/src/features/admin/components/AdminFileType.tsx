import { cn } from '@/lib/utils';

/** Biểu tượng loại tệp nhỏ có góc gập (`.ftype.sm` của thiết kế). */
export function AdminFileType({
    fileName,
    className,
}: {
    fileName: string;
    className?: string;
}) {
    const type = fileName.includes('.')
        ? (fileName.split('.').pop() ?? '').toUpperCase()
        : 'TỆP';
    return (
        <span
            aria-hidden="true"
            className={cn(
                'relative inline-flex h-[34px] w-7 shrink-0 items-center justify-center rounded border border-line bg-raised font-mono text-[9px] font-medium text-muted after:absolute after:-top-px after:-right-px after:size-[9px] after:border-b after:border-l after:border-line after:bg-fold',
                className
            )}
        >
            {type.slice(0, 4)}
        </span>
    );
}
