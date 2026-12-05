import { Share } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ShareToServerDialog } from '@/features/chat/components/ShareToServerDialog';
import type { ChatLinkedContentType } from '@/features/chat/chat.type';

interface ShareToServerButtonProps {
    contentType: ChatLinkedContentType;
    contentId: string;
    title: string;
    className?: string;
    size?: 'sm' | 'md';
    label?: string;
}

/** Nút "Chia sẻ vào server" dùng chung cho trang bài viết và trang tài liệu */
export function ShareToServerButton({
    contentType,
    contentId,
    title,
    className,
    size = 'md',
    label = 'Chia sẻ vào server',
}: ShareToServerButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                size={size}
                variant="secondary"
                className={className}
            >
                <Share
                    aria-hidden="true"
                    size={size === 'sm' ? 14 : 16}
                    strokeWidth={1.6}
                />
                {label}
            </Button>
            {isOpen && (
                <ShareToServerDialog
                    contentId={contentId}
                    contentType={contentType}
                    onClose={() => setIsOpen(false)}
                    title={title}
                />
            )}
        </>
    );
}
