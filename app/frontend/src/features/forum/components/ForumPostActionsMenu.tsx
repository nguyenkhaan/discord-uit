import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    DropdownMenu,
    type DropdownMenuItem,
} from '@/components/common/DropdownMenu';
import { ForumDeletePostDialog } from '@/features/forum/components/ForumDeletePostDialog';

interface ForumPostActionsMenuProps {
    postId: string;
    title: string | undefined;
    /** Bài đã bị gỡ thì không sửa được */
    canEdit: boolean;
    onDeleted?: () => void;
}

/** Nút "…" của tác giả: sửa và xoá bài */
export function ForumPostActionsMenu({
    postId,
    title,
    canEdit,
    onDeleted,
}: ForumPostActionsMenuProps) {
    const navigate = useNavigate();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const items: DropdownMenuItem[] = [
        ...(canEdit
            ? [
                  {
                      key: 'edit',
                      label: 'Sửa bài viết',
                      icon: Pencil,
                      onSelect: () => navigate(`/forum/${postId}/edit`),
                  },
              ]
            : []),
        {
            key: 'delete',
            label: 'Xoá bài viết',
            icon: Trash2,
            tone: 'danger',
            onSelect: () => setIsDeleteOpen(true),
        },
    ];

    return (
        <>
            <DropdownMenu
                icon={Ellipsis}
                items={items}
                label="Tuỳ chọn bài viết"
            />
            <ForumDeletePostDialog
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onDeleted={onDeleted}
                postId={postId}
                title={title}
            />
        </>
    );
}
