import {
    CheckCircle2,
    Clock,
    Eye,
    MessagesSquare,
    Trash2,
    XCircle,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/common/Button';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminFilterSelect } from '@/features/admin/components/AdminFilterSelect';
import { AdminForumDecisionDialog } from '@/features/admin/components/AdminForumDecisionDialog';
import { AdminForumPostDetailModal } from '@/features/admin/components/AdminForumPostDetailModal';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminPagination } from '@/features/admin/components/AdminPagination';
import { AdminRowMenu } from '@/features/admin/components/AdminRowMenu';
import { AdminEmptyRow } from '@/features/admin/components/AdminTableStates';
import { AdminTableToolbar } from '@/features/admin/components/AdminTableToolbar';
import {
    ADMIN_TD_CLASS,
    ADMIN_TH_CLASS,
    adminIconTileVariants,
} from '@/features/admin/components/adminVariants';
import type { AdminSelectOption, AdminTone } from '@/features/admin/admin.type';
import {
    formatAdminDate,
    formatAdminNumber,
    formatAdminTime,
} from '@/features/admin/admin.utils';
import { ADMIN_FORUM_PAGE_SIZE } from '@/features/forum/forum-admin.service';
import {
    useAdminForumPosts,
    useAdminForumPostStatusCounts,
    useModerateForumPostMutation,
} from '@/features/forum/forum-admin.hooks';
import {
    FORUM_POST_ADMIN_TONE,
    FORUM_POST_ALLOWED_ACTIONS,
    FORUM_POST_STATUS_META,
} from '@/features/forum/forum.status';
import type {
    AdminForumPost,
    AdminForumPostFilter,
    ForumModerationAction,
    ForumPostStatus,
} from '@/features/forum/forum.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';

const COLUMN_COUNT = 6;
const SEARCH_DELAY_MS = 300;

type StatusFilter = ForumPostStatus | 'ALL';

const STATUS_ORDER: ForumPostStatus[] = [
    'PENDING_REVIEW',
    'APPROVED',
    'REJECTED',
    'REMOVED',
];

const STATUS_ICONS: Record<ForumPostStatus, LucideIcon> = {
    PENDING_REVIEW: Clock,
    APPROVED: CheckCircle2,
    REJECTED: XCircle,
    REMOVED: Trash2,
};

const STATUS_OPTIONS: readonly AdminSelectOption<StatusFilter>[] = [
    { value: 'ALL', label: 'Tất cả trạng thái' },
    ...STATUS_ORDER.map((status) => ({
        value: status,
        label: FORUM_POST_STATUS_META[status].label,
    })),
];

const DECISION_ERRORS: Partial<Record<number, string>> = {
    400: 'Vui lòng nhập lý do hợp lệ.',
    404: 'Bài viết không còn tồn tại.',
    409: 'Bài đã được xử lý bởi quản trị viên khác. Hãy tải lại danh sách.',
};

interface PendingDecision {
    action: ForumModerationAction;
    post: AdminForumPost;
}

/** M09 — Kiểm duyệt bài diễn đàn: duyệt, từ chối, gỡ */
export default function AdminForumModerationPage() {
    const [filter, setFilter] = useState<AdminForumPostFilter>({
        q: '',
        status: 'PENDING_REVIEW',
        page: 1,
    });
    const [keyword, setKeyword] = useState('');
    const [viewingId, setViewingId] = useState<string | null>(null);
    const [decision, setDecision] = useState<PendingDecision | null>(null);

    const postsQuery = useAdminForumPosts(filter);
    const countsQuery = useAdminForumPostStatusCounts();
    const moderation = useModerateForumPostMutation();

    // Gõ xong mới tìm, quay về trang 1
    useEffect(() => {
        const next = keyword.trim();
        if (next === filter.q) return;
        const timer = setTimeout(
            () => setFilter((current) => ({ ...current, q: next, page: 1 })),
            SEARCH_DELAY_MS
        );
        return () => clearTimeout(timer);
    }, [keyword, filter.q]);

    const posts = postsQuery.data?.items ?? [];
    const totalItems = postsQuery.data?.totalElements ?? 0;
    const totalPages = Math.max(1, postsQuery.data?.totalPages ?? 1);
    const start = (filter.page - 1) * ADMIN_FORUM_PAGE_SIZE;
    const counts = new Map(
        (countsQuery.data ?? []).map((item) => [item.status, item.count ?? 0])
    );
    const isFiltering = filter.q !== '' || filter.status !== 'ALL';

    function changeStatus(status: StatusFilter) {
        setFilter((current) => ({ ...current, status, page: 1 }));
    }

    function openDecision(action: ForumModerationAction, post: AdminForumPost) {
        moderation.reset();
        setDecision({ action, post });
    }

    function confirmDecision(reason?: string) {
        if (!decision?.post.id) return;
        moderation.mutate(
            { postId: decision.post.id, action: decision.action, reason },
            { onSuccess: () => setDecision(null) }
        );
    }

    return (
        <>
            <AdminPageHeader
                description="Duyệt, từ chối hoặc gỡ bài viết trên diễn đàn UIT Connect."
                title="Quản lý diễn đàn"
            />

            <section
                aria-label="Số bài theo trạng thái"
                className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                {STATUS_ORDER.map((status) => {
                    const Icon = STATUS_ICONS[status];
                    const tone: AdminTone = FORUM_POST_ADMIN_TONE[status];
                    const isActive = filter.status === status;
                    return (
                        <button
                            aria-pressed={isActive}
                            className={cn(
                                'flex cursor-pointer items-center gap-4 rounded-xl border bg-surface p-5 text-left shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus',
                                isActive
                                    ? 'border-brand'
                                    : 'border-line-subtle hover:border-line-brand-hover'
                            )}
                            key={status}
                            onClick={() =>
                                changeStatus(isActive ? 'ALL' : status)
                            }
                            type="button"
                        >
                            <span className={adminIconTileVariants({ tone })}>
                                <Icon
                                    aria-hidden="true"
                                    className="size-7"
                                    strokeWidth={2.2}
                                />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-medium text-foreground-secondary">
                                    {FORUM_POST_STATUS_META[status].label}
                                </span>
                                <span className="mt-1 block text-2xl font-bold text-heading tabular-nums">
                                    {countsQuery.isPending
                                        ? '…'
                                        : formatAdminNumber(
                                              counts.get(status) ?? 0
                                          )}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </section>

            <section
                aria-label="Danh sách bài viết"
                className="rounded-xl border border-line-subtle bg-surface shadow-soft"
            >
                <AdminTableToolbar
                    filters={
                        <AdminFilterSelect
                            label="Trạng thái"
                            onChange={changeStatus}
                            options={STATUS_OPTIONS}
                            value={filter.status}
                        />
                    }
                    onSearchChange={setKeyword}
                    searchLabel="Tìm bài viết theo tiêu đề"
                    searchPlaceholder="Tìm theo tiêu đề bài viết..."
                    searchValue={keyword}
                />

                <div className="overflow-x-auto">
                    <table
                        aria-busy={postsQuery.isFetching}
                        className="w-full min-w-[880px] border-collapse"
                    >
                        <thead className="bg-surface-subtle/60">
                            <tr>
                                <th className={ADMIN_TH_CLASS} scope="col">
                                    Tiêu đề
                                </th>
                                <th className={ADMIN_TH_CLASS} scope="col">
                                    Chủ đề
                                </th>
                                <th className={ADMIN_TH_CLASS} scope="col">
                                    Người đăng
                                </th>
                                <th className={ADMIN_TH_CLASS} scope="col">
                                    Ngày đăng
                                </th>
                                <th className={ADMIN_TH_CLASS} scope="col">
                                    Trạng thái
                                </th>
                                <th
                                    className={cn(ADMIN_TH_CLASS, 'text-right')}
                                    scope="col"
                                >
                                    Thao tác
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line-subtle">
                            {postsQuery.isPending ? (
                                <tr>
                                    <td
                                        className="px-4 py-10"
                                        colSpan={COLUMN_COUNT}
                                    >
                                        <div
                                            aria-busy="true"
                                            className="h-24 animate-pulse rounded-lg bg-surface-subtle"
                                        />
                                    </td>
                                </tr>
                            ) : postsQuery.isError ? (
                                <tr>
                                    <td
                                        className="px-4 py-10 text-center"
                                        colSpan={COLUMN_COUNT}
                                    >
                                        <p
                                            className="text-sm text-feedback-danger"
                                            role="alert"
                                        >
                                            Không tải được danh sách bài viết.
                                        </p>
                                        <Button
                                            className="mt-2"
                                            onClick={() =>
                                                void postsQuery.refetch()
                                            }
                                            size="compact"
                                            variant="ghost"
                                        >
                                            Thử lại
                                        </Button>
                                    </td>
                                </tr>
                            ) : posts.length === 0 ? (
                                <AdminEmptyRow
                                    colSpan={COLUMN_COUNT}
                                    emptyIcon={MessagesSquare}
                                    emptyTitle="Chưa có bài viết nào"
                                    isFiltering={isFiltering}
                                />
                            ) : (
                                posts.map((post) => {
                                    const status =
                                        post.status ?? 'PENDING_REVIEW';
                                    const actions =
                                        FORUM_POST_ALLOWED_ACTIONS[status];
                                    return (
                                        <tr
                                            className="hover:bg-surface-subtle/50"
                                            key={post.id}
                                        >
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'max-w-sm'
                                                )}
                                            >
                                                <button
                                                    className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                                    onClick={() =>
                                                        setViewingId(
                                                            post.id ?? null
                                                        )
                                                    }
                                                    type="button"
                                                >
                                                    <span className="line-clamp-1 font-semibold text-heading hover:text-brand">
                                                        {post.title}
                                                    </span>
                                                    <span className="line-clamp-1 text-xs text-muted">
                                                        {post.excerpt}
                                                    </span>
                                                </button>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <span className="line-clamp-1 text-xs text-foreground-secondary">
                                                    {(post.topics ?? []).join(
                                                        ', '
                                                    ) || '—'}
                                                </span>
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <span className="text-sm text-foreground">
                                                    {post.authorName ||
                                                        'Thành viên'}
                                                </span>
                                                {post.anonymous && (
                                                    <span className="block text-xs text-muted">
                                                        Ẩn danh
                                                    </span>
                                                )}
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'whitespace-nowrap text-sm'
                                                )}
                                            >
                                                {post.createdAt && (
                                                    <>
                                                        {formatAdminDate(
                                                            post.createdAt
                                                        )}
                                                        <span className="block text-xs text-muted">
                                                            {formatAdminTime(
                                                                post.createdAt
                                                            )}
                                                        </span>
                                                    </>
                                                )}
                                            </td>
                                            <td className={ADMIN_TD_CLASS}>
                                                <AdminBadge
                                                    tone={
                                                        FORUM_POST_ADMIN_TONE[
                                                            status
                                                        ]
                                                    }
                                                    withDot
                                                >
                                                    {
                                                        FORUM_POST_STATUS_META[
                                                            status
                                                        ].label
                                                    }
                                                </AdminBadge>
                                            </td>
                                            <td
                                                className={cn(
                                                    ADMIN_TD_CLASS,
                                                    'text-right'
                                                )}
                                            >
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        aria-label={`Xem bài ${post.title}`}
                                                        className="size-9 min-h-9"
                                                        onClick={() =>
                                                            setViewingId(
                                                                post.id ?? null
                                                            )
                                                        }
                                                        size="icon"
                                                        title="Xem chi tiết"
                                                        variant="ghost"
                                                    >
                                                        <Eye
                                                            aria-hidden="true"
                                                            className="size-4"
                                                        />
                                                    </Button>
                                                    {actions.length > 0 && (
                                                        <AdminRowMenu
                                                            items={[
                                                                ...(actions.includes(
                                                                    'approve'
                                                                )
                                                                    ? [
                                                                          {
                                                                              key: 'approve',
                                                                              label: 'Duyệt',
                                                                              icon: CheckCircle2,
                                                                              tone: 'success' as const,
                                                                              onSelect:
                                                                                  () =>
                                                                                      openDecision(
                                                                                          'approve',
                                                                                          post
                                                                                      ),
                                                                          },
                                                                      ]
                                                                    : []),
                                                                ...(actions.includes(
                                                                    'reject'
                                                                )
                                                                    ? [
                                                                          {
                                                                              key: 'reject',
                                                                              label: 'Từ chối',
                                                                              icon: XCircle,
                                                                              tone: 'warning' as const,
                                                                              onSelect:
                                                                                  () =>
                                                                                      openDecision(
                                                                                          'reject',
                                                                                          post
                                                                                      ),
                                                                          },
                                                                      ]
                                                                    : []),
                                                                ...(actions.includes(
                                                                    'remove'
                                                                )
                                                                    ? [
                                                                          {
                                                                              key: 'remove',
                                                                              label: 'Gỡ bài',
                                                                              icon: Trash2,
                                                                              tone: 'danger' as const,
                                                                              dividerBefore: true,
                                                                              onSelect:
                                                                                  () =>
                                                                                      openDecision(
                                                                                          'remove',
                                                                                          post
                                                                                      ),
                                                                          },
                                                                      ]
                                                                    : []),
                                                            ]}
                                                            label={`Thao tác với bài ${post.title}`}
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <AdminPagination
                    end={Math.min(start + posts.length, totalItems)}
                    itemLabel="bài viết"
                    onPageChange={(page) =>
                        setFilter((current) => ({ ...current, page }))
                    }
                    page={filter.page}
                    start={start}
                    totalItems={totalItems}
                    totalPages={totalPages}
                />
            </section>

            <AdminForumPostDetailModal
                onAction={(action) => {
                    const post = posts.find((item) => item.id === viewingId);
                    if (post) openDecision(action, post);
                }}
                onClose={() => setViewingId(null)}
                postId={viewingId}
            />

            <AdminForumDecisionDialog
                action={decision?.action ?? null}
                errorMessage={
                    moderation.isError
                        ? getApiErrorMessage(
                              moderation.error,
                              DECISION_ERRORS,
                              'Không thực hiện được. Vui lòng thử lại.'
                          )
                        : undefined
                }
                isPending={moderation.isPending}
                key={
                    decision
                        ? `${decision.action}-${decision.post.id}`
                        : 'closed'
                }
                onClose={() => setDecision(null)}
                onConfirm={confirmDecision}
                postTitle={decision?.post.title}
            />
        </>
    );
}
