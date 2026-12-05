import type { VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cardVariants } from '@/components/common/cardVariants';
import { cn } from '@/lib/utils';
export function Card({
    as: Component = 'div',
    interactive,
    padding,
    className,
    ...props
}: HTMLAttributes<HTMLElement> &
    VariantProps<typeof cardVariants> & {
        as?: 'div' | 'section' | 'article';
    }) {
    return (
        <Component
            className={cn(cardVariants({ interactive, padding }), className)}
            {...props}
        />
    );
}
