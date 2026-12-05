import type { ChatReplyView } from '@/features/chat/chat.type';
import {
    chatMessageElementId,
    getReplyPreviewText,
} from '@/features/chat/chat.utils';
import { cn } from '@/lib/utils';

interface ChatReplyQuoteProps {
    reply: ChatReplyView;
    senderName: string;
    isOwn: boolean;
}

/** Khối trích dẫn tin được trả lời, bấm để cuộn tới tin gốc */
export function ChatReplyQuote({
    reply,
    senderName,
    isOwn,
}: ChatReplyQuoteProps) {
    function scrollToOriginal() {
        const element = document.getElementById(
            chatMessageElementId(reply.messageId)
        );
        if (!element) return;
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus({ preventScroll: true });
    }

    return (
        <button
            className={cn(
                'mb-1 flex max-w-full cursor-pointer flex-col border-l-2 border-control py-0.5 pl-2.5 text-left text-caption text-muted transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-accent',
                isOwn ? 'items-end self-end' : 'items-start self-start'
            )}
            onClick={scrollToOriginal}
            title="Xem tin gốc"
            type="button"
        >
            <span
                className={cn(
                    'line-clamp-2 break-words',
                    reply.isDeleted && 'italic'
                )}
            >
                <span className="font-semibold">{senderName}:</span>{' '}
                {getReplyPreviewText(reply)}
            </span>
        </button>
    );
}
