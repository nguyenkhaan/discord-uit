import { Share2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ShareToServerDialog } from '@/features/chat/components/ShareToServerDialog';
import type { ChatLinkedContentType } from '@/features/chat/chat.type';

interface ShareToServerButtonProps {
    contentType: ChatLinkedContentType;
    contentId: string;
    title: string;
}

/** Nút "Chia sẻ vào server" dùng chung cho trang bài viết và trang tài liệu */
export function ShareToServerButton({
    contentType,
    contentId,
    title,
}: ShareToServerButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                size="compact"
                variant="secondary"
            >
                <Share2 aria-hidden="true" className="size-4" />
                Chia sẻ vào server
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
