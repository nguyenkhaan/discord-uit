import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border text-label font-medium transition-[background,border-color,box-shadow,transform] active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45',
    {
        variants: {
            variant: {
                primary:
                    'border-accent bg-accent text-on-accent shadow-e1 hover:border-accent-hover hover:bg-accent-hover hover:shadow-e2',
                secondary:
                    'border-control bg-transparent text-default hover:border-faint hover:bg-hovered',
                ghost: 'border-transparent bg-transparent text-muted hover:bg-hovered hover:text-strong',
                danger: 'border-control bg-transparent text-neg hover:border-faint hover:bg-hovered',
                'danger-fill':
                    'border-neg-fill bg-neg-fill text-on-accent shadow-e1 hover:opacity-90',
                // Đang có cuộc gọi: cùng tông đỏ với nhãn LIVE nhưng nền nhạt để chữ nhỏ vẫn đủ tương phản
                live: 'border-neg/35 bg-neg-bg text-neg hover:border-neg hover:shadow-e1',
            },
            size: {
                sm: 'h-7 px-2.5 text-caption',
                md: 'h-8 px-3',
                lg: 'h-10 px-4 text-body',
                icon: 'size-8 p-0',
                'icon-lg': 'size-10 rounded-full p-0',
            },
            shape: { default: '', pill: 'rounded-full' },
            fullWidth: { true: 'w-full', false: '' },
        },
        compoundVariants: [
            {
                // `.ibtn` của thiết kế: viền `--border`, chữ `muted`, không nền.
                variant: 'secondary',
                size: 'icon-lg',
                className: 'border-line text-muted hover:border-line',
            },
        ],
        defaultVariants: {
            variant: 'primary',
            size: 'md',
            shape: 'default',
            fullWidth: false,
        },
    }
);
