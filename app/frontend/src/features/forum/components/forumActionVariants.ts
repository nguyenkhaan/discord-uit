import { cva } from 'class-variance-authority';

/** Nút hành động dạng viên thuốc của diễn đàn (`.act`, `.act.vote.on`). */
export const forumActionVariants = cva(
    'inline-flex shrink-0 items-center gap-1.5 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
    {
        variants: {
            tone: {
                default:
                    'border-line bg-surface text-muted hover:bg-hovered hover:text-strong',
                up: 'border-transparent bg-accent-soft text-accent-ink',
                down: 'border-transparent bg-neg-bg text-neg',
            },
            size: {
                md: 'h-9 px-3.5 text-label',
                sm: 'h-8 px-3 text-caption',
            },
            iconOnly: { true: 'justify-center px-0', false: '' },
        },
        compoundVariants: [
            { size: 'md', iconOnly: true, className: 'w-9' },
            { size: 'sm', iconOnly: true, className: 'w-8' },
        ],
        defaultVariants: { tone: 'default', size: 'md', iconOnly: false },
    }
);
