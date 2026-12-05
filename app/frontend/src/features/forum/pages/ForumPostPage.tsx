import { ArrowLeft, Pencil } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { ShareToServerButton } from '@/features/chat/components/ShareToServerButton';
import { ForumAuthor } from '@/features/forum/components/ForumAuthor';
import { ForumCommentSection } from '@/features/forum/components/ForumCommentSection';
import { ForumContentView } from '@/features/forum/components/ForumContentView';
import { ForumDeletePostButton } from '@/features/forum/components/ForumDeletePostButton';
import { ForumPageMessage } from '@/features/forum/components/ForumPageMessage';
import { ForumPostStatusBadge } from '@/features/forum/components/ForumPostStatusBadge';
import { ForumPostTimeline } from '@/features/forum/components/ForumPostTimeline';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
import { ForumTopicTags } from '@/features/forum/components/ForumTopicTags';
import { useForumComments } from '@/features/forum/forum-comment.hooks';
import { usePostReactionMutation } from '@/features/forum/forum-reaction.hooks';
import { useForumPost } from '@/features/forum/forum.hooks';
import { FORUM_POST_STATUS_META } from '@/features/forum/forum.status';
import { toRecentForumPost } from '@/features/forum/forum-feed.utils';
import { useRecentForumPosts } from '@/features/forum/forum-recent.hooks';
import { getApiErrorStatus } from '@/lib/api-error';

/** U09 — Đọc bài, bình luận và timeline */
export default function ForumPostPage() {
    const { postId = '' } = useParams<{ postId: string }>();
    const navigate = useNavigate();
    const { data: post, isPending, isError, error } = useForumPost(postId);

    // Chỉ tác giả nhận được status; người khác chỉ thấy bài đã duyệt
    const status = post?.mine ? post.status : undefined;
    const isPublic =
        Boolean(post) && (status === undefined || status === 'APPROVED');
    const commentsQuery = useForumComments(postId, isPublic);
    const reactionMutation = usePostReactionMutation(postId);
    const { remember } = useRecentForumPosts();

    // Lưu bài công khai vào "Bài viết gần đây" của trang Diễn đàn
    useEffect(() => {
        if (!post || !isPublic) return;
        const entry = toRecentForumPost(post);
        if (entry) remember(entry);
    }, [post, isPublic, remember]);

    // Bình luận còn hiện theo thời gian, dùng cho timeline
    const timelineComments = useMemo(
        () =>
            (commentsQuery.data?.comments ?? [])
                .filter((comment) => !comment.deleted && comment.id)
                .map((comment) => ({
                    id: comment.id as string,
                    createdAt: comment.createdAt,
                })),
        [commentsQuery.data]
    );
    const timelineIndexes = useMemo(
        () =>
            new Map(
                timelineComments.map((comment, index) => [comment.id, index])
            ),
        [timelineComments]
    );

    if (isPending) {
        return (
            <div
                aria-busy="true"
                className="mx-auto h-96 w-full max-w-6xl animate-pulse px-4 py-6"
            />
        );
    }

    if (isError || !post) {
        const isMissing = getApiErrorStatus(error) === 404;
        return (
            <ForumPageMessage
                description={
                    isMissing
                        ? 'Bài viết đã bị xoá, chưa được duyệt hoặc không tồn tại.'
                        : 'Đã có lỗi khi tải bài viết. Vui lòng thử lại.'
                }
                title={
                    isMissing
                        ? 'Không tìm thấy bài viết'
                        : 'Không tải được bài viết'
                }
            />
        );
    }

    const showReason =
        (status === 'REJECTED' || status === 'REMOVED') &&
        post.moderationReason;

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            <Link
                className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-brand"
                to="/forum"
            >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Diễn đàn
            </Link>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
                <div className="min-w-0">
                    {status && status !== 'APPROVED' && (
                        <div
                            className="mb-4 rounded-xl border border-line bg-surface-subtle px-4 py-3"
                            role="status"
                        >
                            <p className="flex flex-wrap items-center gap-2 text-body-sm text-foreground-secondary">
                                <ForumPostStatusBadge status={status} />
                                {FORUM_POST_STATUS_META[status].hint}
                            </p>
                            {showReason && (
                                <p className="mt-2 text-body-sm text-feedback-danger">
                                    Lý do: {post.moderationReason}
                                </p>
                            )}
                        </div>
                    )}

                    <article className="rounded-xl border border-line-subtle bg-surface p-5 sm:p-7">
                        <h1 className="break-words text-2xl font-bold text-heading sm:text-[28px]">
                            {post.title}
                        </h1>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <ForumAuthor
                                anonymous={post.anonymous}
                                createdAt={post.createdAt}
                                name={post.authorName}
                            />
                            {post.mine && post.id && (
                                <div className="flex gap-1">
                                    {status !== 'REMOVED' && (
                                        <Link
                                            className={buttonVariants({
                                                size: 'md',
                                                variant: 'ghost',
                                            })}
                                            to={`/forum/${post.id}/edit`}
                                        >
                                            <Pencil
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Sửa
                                        </Link>
                                    )}
                                    <ForumDeletePostButton
                                        onDeleted={() =>
                                            navigate('/forum', {
                                                replace: true,
                                            })
                                        }
                                        postId={post.id}
                                        title={post.title}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="mt-3">
                            <ForumTopicTags
                                isLinkable={isPublic}
                                topics={post.topics}
                            />
                        </div>
                        <div className="mt-5 border-t border-line-subtle pt-4">
                            <ForumContentView content={post.content} />
                        </div>
                        {isPublic && (
                            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4">
                                <ForumReactionButtons
                                    onChange={(next) =>
                                        reactionMutation.mutate(next)
                                    }
                                    summary={post.reactions}
                                />
                                {post.id && (
                                    <div className="ml-auto">
                                        <ShareToServerButton
                                            contentId={post.id}
                                            contentType="FORUM_POST"
                                            title={post.title ?? ''}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </article>

                    {isPublic ? (
                        <ForumCommentSection
                            data={commentsQuery.data}
                            isError={commentsQuery.isError}
                            isLoading={commentsQuery.isPending}
                            onRetry={() => void commentsQuery.refetch()}
                            postId={postId}
                            timelineIndexes={timelineIndexes}
                        />
                    ) : (
                        <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-6 text-center text-body-sm text-muted">
                            Bình luận sẽ mở khi bài được duyệt.
                        </p>
                    )}
                </div>

                {isPublic && (
                    <aside className="hidden lg:block">
                        <div className="sticky top-20">
                            <ForumPostTimeline
                                comments={timelineComments}
                                postCreatedAt={post.createdAt}
                            />
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
