import { cva } from 'class-variance-authority';
export const cardVariants = cva(
    'rounded-xl border border-card bg-surface shadow-e1',
    {
        variants: {
            interactive: {
                true: 'transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-e2 motion-reduce:transform-none',
                false: '',
            },
            padding: { none: '', md: 'p-4', lg: 'p-5' },
        },
        defaultVariants: { interactive: false, padding: 'md' },
    }
);
