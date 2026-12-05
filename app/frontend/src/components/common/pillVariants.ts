import { cva } from 'class-variance-authority';
export const pillVariants = cva(
    'inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-full px-2 text-caption font-semibold',
    {
        variants: {
            tone: {
                pos: 'bg-pos-bg text-pos',
                neg: 'bg-neg-bg text-neg',
                warn: 'bg-warn-bg text-warn',
                info: 'bg-info-bg text-info',
                neutral: 'bg-raised text-muted',
                accent: 'bg-accent-soft text-accent-ink',
            },
        },
        defaultVariants: { tone: 'neutral' },
    }
);
