import { FileText, MessagesSquare, Unlink } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { ChatLinkedContent } from '@/features/chat/chat.type';
import { cn } from '@/lib/utils';

interface ChatLinkedContentCardProps {
    content: ChatLinkedContent;
}

/** Đường dẫn tới nguồn; tài liệu cần slug */
function linkedContentPath(content: ChatLinkedContent): string | null {
    if (!content.id) return null;
    if (content.type === 'FORUM_POST') return `/forum/${content.id}`;
    return content.slug ? `/documents/${content.slug}` : null;
}

/** Thẻ xem trước bài diễn đàn / tài liệu được chia sẻ trong chat */
export function ChatLinkedContentCard({ content }: ChatLinkedContentCardProps) {
    const isPost = content.type === 'FORUM_POST';
    const kind = isPost ? 'Bài diễn đàn' : 'Tài liệu';
    const path = content.available ? linkedContentPath(content) : null;
    const Icon = isPost ? MessagesSquare : FileText;

    if (!path) {
        return (
            <p className="flex w-72 max-w-full items-center gap-2 rounded-xl border border-dashed border-line px-3 py-2 text-body-sm italic text-muted">
                <Unlink aria-hidden="true" className="size-4 shrink-0" />
                {kind} không còn khả dụng.
            </p>
        );
    }

    return (
        <Link
            aria-label={`Mở ${kind.toLowerCase()}: ${content.title ?? ''}`}
            className={cn(
                'block w-72 max-w-full rounded-xl border border-line-subtle bg-surface p-3 text-left transition-colors',
                'hover:border-brand hover:bg-brand-subtle/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus/20'
            )}
            to={path}
        >
            <span className="flex items-center gap-1.5 text-caption font-medium text-accent-ink">
                <Icon aria-hidden="true" className="size-3.5" />
                {kind}
            </span>
            <span className="mt-1 line-clamp-2 block font-semibold text-heading">
                {content.title}
            </span>
            {content.excerpt && (
                <span className="mt-1 line-clamp-2 block text-body-sm text-foreground-secondary">
                    {content.excerpt}
                </span>
            )}
        </Link>
    );
}
