import type { VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { pillVariants } from '@/components/common/pillVariants';
import { cn } from '@/lib/utils';
export function Pill({
    tone,
    className,
    ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof pillVariants>) {
    return (
        <span className={cn(pillVariants({ tone }), className)} {...props} />
    );
}
