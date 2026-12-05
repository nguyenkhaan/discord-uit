import { cva } from 'class-variance-authority';

/** Nút hành động dạng viên thuốc của diễn đàn (`.act`, `.act.vote.on`). */
export const forumActionVariants = cva(
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border text-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
    {
        variants: {
            tone: {
                default:
                    'border-line bg-surface text-muted hover:bg-hovered hover:text-strong',
                up: 'border-transparent bg-accent-soft text-accent-ink',
                down: 'border-transparent bg-neg-bg text-neg',
            },
            iconOnly: {
                true: 'w-9 justify-center px-0',
                false: 'px-3.5',
            },
        },
        defaultVariants: { tone: 'default', iconOnly: false },
    }
);
