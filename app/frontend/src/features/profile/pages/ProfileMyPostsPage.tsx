import axios from 'axios';
import {
    AlertCircle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Eye,
    FileText,
    MessageSquareText,
    Pencil,
    Search,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import {
    useDeleteMyForumPostMutation,
    useMyForumPostsQuery,
    useUpdateMyForumPostMutation,
} from '@/features/profile/profile.hooks';
import type {
    MyForumPostResponse,
    MyForumPostStatus,
} from '@/features/profile/profile.service';

const PAGE_SIZE = 5;

type StatusFilter = 'ALL' | MyForumPostStatus;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Tất cả trạng thái' },
    { value: 'APPROVED', label: 'Đã đăng' },
    { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
    { value: 'REJECTED', label: 'Bị từ chối' },
    { value: 'REMOVED', label: 'Đã gỡ' },
];

const STATUS_PRESENTATION: Record<
    MyForumPostStatus,
    { label: string; className: string; icon: typeof Clock3 }
> = {
    PENDING_REVIEW: {
        label: 'Chờ duyệt',
        className: 'bg-warning-subtle text-feedback-warning',
        icon: Clock3,
    },
    APPROVED: {
        label: 'Đã đăng',
        className: 'bg-feedback-success/10 text-feedback-success',
        icon: CheckCircle2,
    },
    REJECTED: {
        label: 'Bị từ chối',
        className: 'bg-danger-subtle text-feedback-danger',
        icon: XCircle,
    },
    REMOVED: {
        label: 'Đã gỡ',
        className: 'bg-surface-subtle text-muted',
        icon: XCircle,
    },
};

function readApiError(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message || fallback;
    }
    return fallback;
}

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(date);
}

function PostStatusBadge({ status }: { status: MyForumPostStatus }) {
    const presentation = STATUS_PRESENTATION[status];
    const Icon = presentation.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${presentation.className}`}
        >
            <Icon aria-hidden="true" className="size-3.5" />
            {presentation.label}
        </span>
    );
}

export default function ProfileMyPostsPage() {
    const [searchInput, setSearchInput] = useState('');
    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [page, setPage] = useState(0);
    const [editingPost, setEditingPost] = useState<MyForumPostResponse | null>(
        null
    );
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editTopics, setEditTopics] = useState('');
    const [postToDelete, setPostToDelete] =
        useState<MyForumPostResponse | null>(null);
    const [moderationPost, setModerationPost] =
        useState<MyForumPostResponse | null>(null);

    const postsQuery = useMyForumPostsQuery({
        page,
        size: PAGE_SIZE,
        keyword: keyword || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
    });
    const updateMutation = useUpdateMyForumPostMutation();
    const deleteMutation = useDeleteMyForumPostMutation();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setKeyword(searchInput.trim());
            setPage(0);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const posts = postsQuery.data?.posts ?? [];
    const totalElements = postsQuery.data?.totalElements ?? 0;
    const totalPages = postsQuery.data?.totalPages ?? 0;
    const firstItem = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
    const lastItem = Math.min((page + 1) * PAGE_SIZE, totalElements);

    function openEditModal(post: MyForumPostResponse) {
        setEditingPost(post);
        setEditTitle(post.title);
        setEditContent(post.content);
        setEditTopics(post.topics.join(', '));
    }

    async function handleUpdatePost(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingPost) return;
        if (!editTitle.trim()) {
            toast.error('Tiêu đề bài viết không được để trống.');
            return;
        }
        if (!editContent.trim()) {
            toast.error('Nội dung bài viết không được để trống.');
            return;
        }

        const topics = [
            ...new Set(
                editTopics
                    .split(',')
                    .map((topic) => topic.trim())
                    .filter(Boolean)
            ),
        ];

        try {
            await updateMutation.mutateAsync({
                postId: editingPost.id,
                request: {
                    title: editTitle.trim(),
                    content: editContent.trim(),
                    topics,
                },
            });
            toast.success(
                'Đã cập nhật bài viết. Bài viết được chuyển về trạng thái chờ duyệt.'
            );
            setEditingPost(null);
        } catch (error) {
            toast.error(
                readApiError(
                    error,
                    'Không thể cập nhật bài viết. Vui lòng thử lại.'
                )
            );
        }
    }

    async function handleDeletePost() {
        if (!postToDelete) return;
        try {
            await deleteMutation.mutateAsync(postToDelete.id);
            toast.success('Đã xóa bài viết khỏi danh sách của bạn.');
            setPostToDelete(null);
            if (posts.length === 1 && page > 0) {
                setPage((current) => Math.max(0, current - 1));
            }
        } catch (error) {
            toast.error(
                readApiError(error, 'Không thể xóa bài viết. Vui lòng thử lại.')
            );
        }
    }

    function getPostMenuItems(post: MyForumPostResponse) {
        return [
            {
                key: 'view',
                label: 'Xem chi tiết',
                icon: Eye,
                onSelect: () =>
                    toast.info(
                        'Tính năng xem chi tiết bài viết sẽ sớm ra mắt.'
                    ),
            },
            ...(post.moderationReason &&
            (post.status === 'REJECTED' || post.status === 'REMOVED')
                ? [
                      {
                          key: 'moderation-reason',
                          label:
                              post.status === 'REJECTED'
                                  ? 'Xem lý do từ chối'
                                  : 'Xem lý do gỡ',
                          icon: MessageSquareText,
                          onSelect: () => setModerationPost(post),
                      },
                  ]
                : []),
            ...(post.status !== 'REMOVED'
                ? [
                      {
                          key: 'edit',
                          label: 'Chỉnh sửa bài viết',
                          icon: Pencil,
                          onSelect: () => openEditModal(post),
                      },
                  ]
                : []),
            {
                key: 'delete',
                label: 'Xóa bài viết',
                icon: Trash2,
                tone: 'danger' as const,
                onSelect: () => setPostToDelete(post),
            },
        ];
    }

    return (
        <div className="space-y-4">
            <section className="rounded-2xl border border-line-subtle bg-surface p-4 sm:p-5">
                <div className="mb-4">
                    <h2 className="text-base font-bold text-heading">
                        Bài viết của tôi ({totalElements})
                    </h2>
                    <p className="mt-1 text-sm text-foreground-secondary">
                        Quản lý các bài viết bạn đã đăng trên diễn đàn.
                    </p>
                </div>

                <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                    <Input
                        aria-label="Tìm kiếm bài viết"
                        className="h-10 flex-1"
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Tìm kiếm bài viết..."
                        startIcon={
                            <Search aria-hidden="true" className="size-4" />
                        }
                        value={searchInput}
                    />
                    <select
                        aria-label="Lọc theo trạng thái"
                        className="h-10 rounded-xl border border-line bg-surface px-3 text-sm text-foreground outline-none transition focus:border-brand focus:ring-3 focus:ring-focus/30 sm:w-52"
                        onChange={(event) => {
                            setStatusFilter(event.target.value as StatusFilter);
                            setPage(0);
                        }}
                        value={statusFilter}
                    >
                        {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {postsQuery.isPending && !postsQuery.data ? (
                    <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted">
                        <span className="size-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                        Đang tải danh sách bài viết...
                    </div>
                ) : postsQuery.isError ? (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                        <AlertCircle className="size-8 text-feedback-danger" />
                        <p className="text-sm text-foreground-secondary">
                            Không thể tải danh sách bài viết.
                        </p>
                        <Button
                            onClick={() => void postsQuery.refetch()}
                            size="compact"
                            variant="secondary"
                        >
                            Thử lại
                        </Button>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
                        <span className="grid size-12 place-items-center rounded-2xl bg-brand-subtle text-brand">
                            <FileText className="size-6" />
                        </span>
                        <p className="font-semibold text-heading">
                            {keyword || statusFilter !== 'ALL'
                                ? 'Không tìm thấy bài viết phù hợp'
                                : 'Bạn chưa có bài viết nào'}
                        </p>
                        <p className="max-w-md text-sm text-muted">
                            {keyword || statusFilter !== 'ALL'
                                ? 'Thử thay đổi từ khóa hoặc bộ lọc trạng thái.'
                                : 'Các bài viết bạn tạo sẽ xuất hiện tại đây.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line-subtle">
                            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                                <thead className="bg-surface-subtle text-xs font-semibold text-foreground-secondary">
                                    <tr>
                                        <th className="w-12 px-3 py-3">#</th>
                                        <th className="px-3 py-3">Tiêu đề</th>
                                        <th className="px-3 py-3">Chủ đề</th>
                                        <th className="w-32 px-3 py-3">
                                            Ngày đăng
                                        </th>
                                        <th className="w-36 px-3 py-3">
                                            Trạng thái
                                        </th>
                                        <th className="w-12 px-3 py-3 text-right">
                                            <span className="sr-only">
                                                Thao tác
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line-subtle">
                                    {posts.map((post, index) => (
                                        <tr
                                            className="transition-colors hover:bg-surface-subtle/60"
                                            key={post.id}
                                        >
                                            <td className="px-3 py-3 text-muted">
                                                {page * PAGE_SIZE + index + 1}
                                            </td>
                                            <td className="max-w-sm px-3 py-3">
                                                <p className="line-clamp-2 font-semibold text-heading">
                                                    {post.title}
                                                </p>
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex max-w-56 flex-wrap gap-1">
                                                    {post.topics.length > 0 ? (
                                                        <>
                                                            {post.topics
                                                                .slice(0, 2)
                                                                .map(
                                                                    (topic) => (
                                                                        <span
                                                                            className="rounded-full bg-brand-subtle px-2 py-1 text-xs font-medium text-brand"
                                                                            key={
                                                                                topic
                                                                            }
                                                                        >
                                                                            {
                                                                                topic
                                                                            }
                                                                        </span>
                                                                    )
                                                                )}
                                                            {post.topics
                                                                .length > 2 && (
                                                                <span className="rounded-full bg-surface-subtle px-2 py-1 text-xs text-muted">
                                                                    +
                                                                    {post.topics
                                                                        .length -
                                                                        2}
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="text-xs text-muted">
                                                            —
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-foreground-secondary">
                                                {formatDate(post.createdAt)}
                                            </td>
                                            <td className="px-3 py-3">
                                                <PostStatusBadge
                                                    status={post.status}
                                                />
                                            </td>
                                            <td className="px-2 py-3 text-right">
                                                <DropdownMenu
                                                    label={`Thao tác với bài viết ${post.title}`}
                                                    items={getPostMenuItems(
                                                        post
                                                    )}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted">
                                Hiển thị {firstItem}–{lastItem} trong{' '}
                                {totalElements} bài viết
                            </p>
                            {totalPages > 1 && (
                                <div className="flex items-center justify-end gap-1">
                                    <Button
                                        aria-label="Trang trước"
                                        disabled={
                                            page === 0 || postsQuery.isFetching
                                        }
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.max(0, current - 1)
                                            )
                                        }
                                        size="icon"
                                        variant="secondary"
                                    >
                                        <ChevronLeft className="size-4" />
                                    </Button>
                                    {Array.from(
                                        { length: totalPages },
                                        (_, index) => index
                                    )
                                        .filter(
                                            (index) =>
                                                index === 0 ||
                                                index === totalPages - 1 ||
                                                Math.abs(index - page) <= 1
                                        )
                                        .map(
                                            (
                                                pageIndex,
                                                index,
                                                visiblePages
                                            ) => (
                                                <span
                                                    className="contents"
                                                    key={pageIndex}
                                                >
                                                    {index > 0 &&
                                                        pageIndex -
                                                            visiblePages[
                                                                index - 1
                                                            ] >
                                                            1 && (
                                                            <span className="px-1 text-muted">
                                                                …
                                                            </span>
                                                        )}
                                                    <Button
                                                        aria-current={
                                                            pageIndex === page
                                                                ? 'page'
                                                                : undefined
                                                        }
                                                        disabled={
                                                            postsQuery.isFetching
                                                        }
                                                        onClick={() =>
                                                            setPage(pageIndex)
                                                        }
                                                        size="icon"
                                                        variant={
                                                            pageIndex === page
                                                                ? 'primary'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {pageIndex + 1}
                                                    </Button>
                                                </span>
                                            )
                                        )}
                                    <Button
                                        aria-label="Trang sau"
                                        disabled={
                                            page >= totalPages - 1 ||
                                            postsQuery.isFetching
                                        }
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.min(
                                                    totalPages - 1,
                                                    current + 1
                                                )
                                            )
                                        }
                                        size="icon"
                                        variant="secondary"
                                    >
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </section>

            <Modal
                description="Chỉnh sửa nội dung bài viết của bạn. Sau khi lưu, bài viết sẽ được gửi duyệt lại."
                footer={
                    <>
                        <Button
                            onClick={() => setEditingPost(null)}
                            variant="secondary"
                            disabled={updateMutation.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            form="edit-my-forum-post-form"
                            type="submit"
                            disabled={updateMutation.isPending}
                        >
                            {updateMutation.isPending
                                ? 'Đang lưu...'
                                : 'Lưu thay đổi'}
                        </Button>
                    </>
                }
                isCloseDisabled={updateMutation.isPending}
                isOpen={editingPost !== null}
                onClose={() => setEditingPost(null)}
                size="lg"
                title="Chỉnh sửa bài viết"
            >
                <form
                    className="space-y-4"
                    id="edit-my-forum-post-form"
                    onSubmit={(event) => void handleUpdatePost(event)}
                >
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-medium text-foreground"
                            htmlFor="my-post-title"
                        >
                            Tiêu đề
                        </label>
                        <Input
                            id="my-post-title"
                            className="h-10 w-full"
                            maxLength={255}
                            value={editTitle}
                            onChange={(event) =>
                                setEditTitle(event.target.value)
                            }
                            required
                        />
                    </div>
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-medium text-foreground"
                            htmlFor="my-post-topics"
                        >
                            Chủ đề
                        </label>
                        <Input
                            id="my-post-topics"
                            className="h-10 w-full"
                            maxLength={400}
                            value={editTopics}
                            onChange={(event) =>
                                setEditTopics(event.target.value)
                            }
                            placeholder="Ví dụ: Học tập, Lập trình, Đồ án"
                        />
                        <p className="mt-1 text-xs text-muted">
                            Phân cách các chủ đề bằng dấu phẩy (tối đa 10 chủ
                            đề).
                        </p>
                    </div>
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-medium text-foreground"
                            htmlFor="my-post-content"
                        >
                            Nội dung
                        </label>
                        <textarea
                            className="min-h-40 w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand focus:ring-3 focus:ring-focus/30"
                            id="my-post-content"
                            maxLength={20000}
                            onChange={(event) =>
                                setEditContent(event.target.value)
                            }
                            required
                            value={editContent}
                        />
                    </div>
                </form>
            </Modal>

            <Modal
                footer={
                    <Button onClick={() => setModerationPost(null)}>
                        Đóng
                    </Button>
                }
                isOpen={moderationPost !== null}
                onClose={() => setModerationPost(null)}
                size="md"
                title={
                    moderationPost?.status === 'REJECTED'
                        ? 'Lý do từ chối bài viết'
                        : 'Lý do gỡ bài viết'
                }
            >
                <p className="whitespace-pre-wrap text-sm leading-6 text-foreground-secondary">
                    {moderationPost?.moderationReason ||
                        'Không có thông tin lý do.'}
                </p>
            </Modal>

            <ConfirmDialog
                confirmLabel="Xóa bài viết"
                description={
                    <>
                        Bạn có chắc chắn muốn xóa bài viết{' '}
                        <strong>{postToDelete?.title}</strong>? Bài viết sẽ được
                        ẩn khỏi danh sách của bạn.
                    </>
                }
                isOpen={postToDelete !== null}
                isPending={deleteMutation.isPending}
                onClose={() => setPostToDelete(null)}
                onConfirm={() => void handleDeletePost()}
                title="Xóa bài viết"
                tone="danger"
            />
        </div>
    );
}
