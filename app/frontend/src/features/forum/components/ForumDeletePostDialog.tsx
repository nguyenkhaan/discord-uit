import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useDeleteForumPostMutation } from '@/features/forum/forum.hooks';

interface ForumDeletePostDialogProps {
    postId: string;
    title: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onDeleted?: () => void;
}

/** Hộp thoại xác nhận xoá bài */
export function ForumDeletePostDialog({
    postId,
    title,
    isOpen,
    onClose,
    onDeleted,
}: ForumDeletePostDialogProps) {
    const { mutate, isPending, isError, reset } = useDeleteForumPostMutation();

    function close() {
        reset();
        onClose();
    }

    function confirm() {
        mutate(postId, {
            onSuccess: () => {
                onClose();
                onDeleted?.();
            },
        });
    }

    return (
        <ConfirmDialog
            confirmLabel="Xoá bài"
            description={
                <>
                    Bài viết sẽ bị xoá khỏi diễn đàn và không khôi phục được.
                    {isError && (
                        <span
                            className="mt-2 block text-feedback-danger"
                            role="alert"
                        >
                            Không xoá được bài. Vui lòng thử lại.
                        </span>
                    )}
                </>
            }
            isOpen={isOpen}
            isPending={isPending}
            onClose={close}
            onConfirm={confirm}
            title={`Xoá “${title ?? 'bài viết'}”?`}
            tone="danger"
        />
    );
}
