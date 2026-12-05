import { cva } from 'class-variance-authority';

export const adminBadgeVariants = cva(
    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium',
    {
        variants: {
            tone: {
                info: 'bg-info-bg text-accent',
                success: 'bg-pos-bg text-pos',
                warning: 'bg-warn-bg text-warn',
                danger: 'bg-neg-bg text-neg',
                violet: 'bg-accent-soft text-accent-ink',
                neutral: 'bg-raised text-default',
            },
        },
        defaultVariants: { tone: 'neutral' },
    }
);

export const adminDotVariants = cva('size-2 shrink-0 rounded-full', {
    variants: {
        tone: {
            info: 'bg-accent',
            success: 'bg-pos',
            warning: 'bg-warn',
            danger: 'bg-neg',
            violet: 'bg-accent-ink',
            neutral: 'bg-faint',
        },
    },
    defaultVariants: { tone: 'neutral' },
});

export const adminTextToneVariants = cva('', {
    variants: {
        tone: {
            info: 'text-accent',
            success: 'text-pos',
            warning: 'text-warn',
            danger: 'text-neg',
            violet: 'text-accent-ink',
            neutral: 'text-default',
        },
    },
    defaultVariants: { tone: 'neutral' },
});

export const adminIconTileVariants = cva('grid shrink-0 place-items-center', {
    variants: {
        tone: {
            info: 'bg-info-bg text-accent',
            success: 'bg-pos-bg text-pos',
            warning: 'bg-warn-bg text-warn',
            danger: 'bg-neg-bg text-neg',
            violet: 'bg-accent-soft text-accent-ink',
            neutral: 'bg-raised text-muted',
        },
        shape: {
            circle: 'size-14 rounded-full',
            square: 'size-10 rounded-lg',
        },
    },
    defaultVariants: { tone: 'neutral', shape: 'circle' },
});

/** Ô checkbox dùng trong bảng admin */
export const ADMIN_CHECKBOX_CLASS =
    'size-4 cursor-pointer rounded border-line accent-brand focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent';

export const ADMIN_TH_CLASS =
    'px-3 pt-0 pb-2.5 text-left text-caption font-medium whitespace-nowrap text-faint';

export const ADMIN_TD_CLASS = 'px-3 py-2.5 align-middle text-label';
