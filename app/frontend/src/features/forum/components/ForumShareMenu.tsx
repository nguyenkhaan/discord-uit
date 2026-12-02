import { Forward, Link2, Send } from 'lucide-react';
import { useState } from 'react';

import { DropdownMenu } from '@/components/common/DropdownMenu';
import { ShareToServerDialog } from '@/features/chat/components/ShareToServerDialog';
import { showToast } from '@/lib/toast';

interface ForumShareMenuProps {
    postId: string;
    title: string;
}

/** Nút chia sẻ kiểu Facebook: sao chép liên kết hoặc chia sẻ vào server */
export function ForumShareMenu({ postId, title }: ForumShareMenuProps) {
    const [isServerDialogOpen, setIsServerDialogOpen] = useState(false);

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(
                `${window.location.origin}/forum/${postId}`
            );
            showToast('Đã sao chép liên kết bài viết.');
        } catch {
            showToast(
                'Không thể sao chép. Hãy sao chép địa chỉ trên trình duyệt.'
            );
        }
    }

    return (
        <>
            <DropdownMenu
                icon={Forward}
                items={[
                    {
                        key: 'copy-link',
                        label: 'Sao chép liên kết',
                        icon: Link2,
                        onSelect: () => void copyLink(),
                    },
                    {
                        key: 'share-server',
                        label: 'Chia sẻ vào server',
                        icon: Send,
                        onSelect: () => setIsServerDialogOpen(true),
                    },
                ]}
                label="Chia sẻ bài viết"
                triggerLabel="Chia sẻ"
            />
            {isServerDialogOpen && (
                <ShareToServerDialog
                    contentId={postId}
                    contentType="FORUM_POST"
                    onClose={() => setIsServerDialogOpen(false)}
                    title={title}
                />
            )}
        </>
    );
}
