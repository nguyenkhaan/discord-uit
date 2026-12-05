import { cva } from 'class-variance-authority';

/** Kiểu bong bóng tin nhắn */
export const chatBubbleVariants = cva('max-w-full break-words text-body', {
    variants: {
        tone: {
            own: 'text-default',
            other: 'text-default',
            deleted: 'italic text-muted',
        },
    },
    defaultVariants: { tone: 'other' },
});
