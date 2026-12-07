import { showToast } from '@/lib/toast';

/** Sao chép liên kết tuyệt đối của bài viết và báo kết quả bằng toast. */
export async function copyForumPostLink(postId: string) {
    try {
        await navigator.clipboard.writeText(
            `${window.location.origin}/forum/${postId}`
        );
        showToast('Đã sao chép liên kết bài viết.');
    } catch {
        showToast('Không thể sao chép liên kết.');
    }
}
