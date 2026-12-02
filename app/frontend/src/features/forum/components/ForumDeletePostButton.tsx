import { Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ForumDeletePostDialog } from '@/features/forum/components/ForumDeletePostDialog';

interface ForumDeletePostButtonProps {
    postId: string;
    title: string | undefined;
    onDeleted?: () => void;
}

/** Nút xoá bài kèm hộp thoại xác nhận */
export function ForumDeletePostButton({
    postId,
    title,
    onDeleted,
}: ForumDeletePostButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button
                className="text-feedback-danger hover:bg-danger-subtle hover:text-feedback-danger"
                onClick={() => setIsOpen(true)}
                size="compact"
                variant="ghost"
            >
                <Trash2 aria-hidden="true" className="size-4" />
                Xoá
            </Button>
            <ForumDeletePostDialog
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                onDeleted={onDeleted}
                postId={postId}
                title={title}
            />
        </>
    );
}
