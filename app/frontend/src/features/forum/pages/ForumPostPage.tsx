import { ArrowLeft, Flag, MessageCircle, Pencil, Share } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { buttonVariants } from '@/components/common/buttonVariants';
import { EmptyState } from '@/components/common/EmptyState';
import { Skeleton } from '@/components/common/Skeleton';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { ShareToServerButton } from '@/features/chat/components/ShareToServerButton';
import { ForumCommentSection } from '@/features/forum/components/ForumCommentSection';
import { ForumContentView } from '@/features/forum/components/ForumContentView';
import { ForumDeletePostButton } from '@/features/forum/components/ForumDeletePostButton';
import { ForumPageMessage } from '@/features/forum/components/ForumPageMessage';
import { ForumPostStatusBadge } from '@/features/forum/components/ForumPostStatusBadge';
import { ForumPostTimeline } from '@/features/forum/components/ForumPostTimeline';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
import { forumActionVariants } from '@/features/forum/components/forumActionVariants';
import { useForumComments } from '@/features/forum/forum-comment.hooks';
import { usePostReactionMutation } from '@/features/forum/forum-reaction.hooks';
import {
    useForumFeed,
    useForumPost,
    useForumPostAuthorProfile,
} from '@/features/forum/forum.hooks';
import { FORUM_POST_STATUS_META } from '@/features/forum/forum.status';
import { toRecentForumPost } from '@/features/forum/forum-feed.utils';
import { useRecentForumPosts } from '@/features/forum/forum-recent.hooks';
import { copyForumPostLink } from '@/features/forum/forum-link';
import { formatForumTime } from '@/features/forum/forum.utils';
import { getApiErrorStatus } from '@/lib/api-error';
import { COVER_POSITION_CLASS, coverPositionClass, readCoverPosition } from '@/features/forum/forum-image.utils';
import { ReportDialog } from '@/features/report/components/ReportDialog';
import { cn } from '@/lib/utils';

export default function ForumPostPage() {
    const { postId = '' } = useParams<{ postId: string }>();
    const [reportOpen, setReportOpen] = useState(false);
    const navigate = useNavigate();
    const { data: post, isPending, isError, error } = useForumPost(postId);
    const authorProfile = useForumPostAuthorProfile(postId, Boolean(post));
    const status = post?.mine ? post.status : undefined;
    const isPublic =
        Boolean(post) && (status === undefined || status === 'APPROVED');
    const commentsQuery = useForumComments(postId, isPublic);
    const reaction = usePostReactionMutation(postId);
    const { remember, forget } = useRecentForumPosts();
    const related = useForumFeed({
        q: '',
        topics: post?.topics?.slice(0, 1) ?? [],
        sort: 'NEWEST',
    });
    useEffect(() => {
        if (!postId) return;
        if (isError) {
            const code = getApiErrorStatus(error);
            if (code === 403 || code === 404) forget(postId);
            return;
        }
        if (!post) return;
        if (!isPublic) {
            forget(postId);
            return;
        }
        const entry = toRecentForumPost(post);
        if (entry) remember(entry);
    }, [postId, post, isPublic, isError, error, remember, forget]);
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
    if (isPending)
        return (
            <div
                aria-busy="true"
                className="mx-auto max-w-[1440px] space-y-4 p-4 md:p-8"
            >
                <Skeleton className="h-12 w-1/3" />
                <Skeleton className="h-[340px] w-full" />
                <Skeleton className="h-40 w-full" />
            </div>
        );
    if (isError || !post) {
        const missing = getApiErrorStatus(error) === 404;
        return (
            <ForumPageMessage
                title={
                    missing
                        ? 'Không tìm thấy bài viết'
                        : 'Không tải được bài viết'
                }
                description={
                    missing
                        ? 'Bài viết đã bị xoá, chưa được duyệt hoặc không tồn tại.'
                        : 'Đã có lỗi khi tải bài viết. Vui lòng thử lại.'
                }
            />
        );
    }
    const publicAuthor =
        !post.anonymous && authorProfile.data && !authorProfile.data.anonymous
            ? authorProfile.data
            : null;
    const name = publicAuthor?.fullName || post.authorName || 'Thành viên';
    const avatarUrl = publicAuthor?.avatarUrl ?? undefined;
    const relatedPosts = (
        related.data?.pages.flatMap((page) => page.items ?? []) ?? []
    )
        .filter((item) => item.id && item.id !== postId)
        .slice(0, 3);
    const aside = (
        <>
            <div className="overflow-hidden rounded-xl border border-card bg-surface shadow-e1">
                {post.coverImageUrl && (
                    <img
                        src={post.coverImageUrl}
                        alt=""
                        onError={(event) => {
                            event.currentTarget.hidden = true;
                        }}
                        className="h-16 w-full object-cover"
                    />
                )}
                <div className="relative space-y-2 px-4 py-4">
                    <UserAvatar
                        name={name}
                        src={avatarUrl}
                        size={56}
                        anonymous={post.anonymous}
                        className="border-[3px] border-surface"
                    />
                    <div>
                        <p className="font-semibold text-strong">{name}</p>
                        <p className="text-caption text-faint">
                            {post.anonymous ? 'Ẩn danh' : 'Thành viên'}
                        </p>
                    </div>
                    {publicAuthor && (
                        <dl className="grid grid-cols-2 gap-2 border-t border-rule pt-3 text-center">
                            <div>
                                <dt className="text-caption text-faint">
                                    Bài viết
                                </dt>
                                <dd className="text-body font-semibold text-strong tabular-nums">
                                    {publicAuthor.approvedPostCount ?? 0}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-caption text-faint">
                                    Bình luận
                                </dt>
                                <dd className="text-body font-semibold text-strong tabular-nums">
                                    {publicAuthor.visibleCommentCount ?? 0}
                                </dd>
                            </div>
                        </dl>
                    )}
                </div>
            </div>
            <section>
                <h2 className="mb-3 text-section font-semibold text-strong">
                    Cùng chủ đề
                </h2>
                {!post.topics?.length ? (
                    <EmptyState title="Chưa có bài liên quan" />
                ) : related.isPending ? (
                    <Skeleton className="h-20" />
                ) : related.isError ? (
                    <p className="text-label text-neg">
                        Không tải được bài liên quan.
                    </p>
                ) : relatedPosts.length ? (
                    relatedPosts.map((item) => (
                        <Link
                            key={item.id}
                            to={`/forum/${item.id}`}
                            className="flex items-center gap-3 border-b border-rule py-2.5"
                        >
                            {item.coverImageUrl && <img src={item.coverImageUrl} alt="" onError={(event) => { event.currentTarget.hidden = true; }} className={cn('size-14 rounded-lg object-cover', coverPositionClass(item.coverPosition))} />}
                            <span className="line-clamp-2 text-label font-semibold text-strong">
                                {item.title}
                            </span>
                        </Link>
                    ))
                ) : (
                    <EmptyState title="Chưa có bài liên quan" />
                )}
            </section>
            {isPublic && (
                <ForumPostTimeline
                    comments={timelineComments}
                    postCreatedAt={post.createdAt}
                />
            )}
        </>
    );
    return (
        <PageWithAside width="desktop" aside={aside}>
            <div className="mx-auto max-w-[1440px] space-y-4">
                <Link
                    to="/forum"
                    className="inline-flex items-center gap-1.5 text-label text-muted hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                    <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                    Diễn đàn
                </Link>
                {status && status !== 'APPROVED' && (
                    <div
                        role="status"
                        className="rounded-xl border border-line bg-surface px-4 py-3"
                    >
                        <p className="flex flex-wrap items-center gap-2 text-label text-muted">
                            <ForumPostStatusBadge status={status} />
                            {FORUM_POST_STATUS_META[status].hint}
                        </p>
                        {(status === 'REJECTED' || status === 'REMOVED') &&
                            post.moderationReason && (
                                <p className="mt-2 text-label text-neg">
                                    Lý do: {post.moderationReason}
                                </p>
                            )}
                    </div>
                )}
                <article className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <UserAvatar
                            name={name}
                            src={avatarUrl}
                            size={40}
                            anonymous={post.anonymous}
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-strong">
                                {name}
                            </p>
                            <p className="text-caption text-faint">
                                {(post.topics ?? []).map((topic) => (
                                    <span key={topic}>
                                        {isPublic ? (
                                            <Link
                                                to={`/forum?topic=${encodeURIComponent(topic)}`}
                                                className="text-accent-ink hover:underline"
                                            >
                                                #{topic}
                                            </Link>
                                        ) : (
                                            <span className="text-accent-ink">
                                                #{topic}
                                            </span>
                                        )}
                                        {' · '}
                                    </span>
                                ))}
                                {post.createdAt && (
                                    <time dateTime={post.createdAt}>
                                        {formatForumTime(post.createdAt)}
                                    </time>
                                )}
                            </p>
                        </div>
                        {isPublic && post.id && (
                            <ShareToServerButton
                                contentId={post.id}
                                contentType="FORUM_POST"
                                title={post.title ?? ''}
                                size="sm"
                                label="Chia sẻ"
                            />
                        )}
                    </div>
                    <h1 className="break-words text-[28px] leading-[1.25] font-bold tracking-[-.02em] text-strong md:text-[32px]">
                        {post.title}
                    </h1>
                    {post.coverImageUrl && <img src={post.coverImageUrl} alt="Ảnh bìa bài viết" onError={(event) => { event.currentTarget.hidden = true; }} className={cn('h-[300px] w-full rounded-[14px] object-cover', COVER_POSITION_CLASS[readCoverPosition(post.content)])} />}
                    <div className="text-section leading-[1.75] [&_.tiptap]:text-[15px] [&_.tiptap]:leading-[1.75]">
                        <ForumContentView content={post.content} />
                    </div>
                    {post.mine && post.id && (
                        <div className="flex flex-wrap gap-2">
                            {status !== 'REMOVED' && (
                                <Link
                                    className={buttonVariants({
                                        size: 'md',
                                        variant: 'secondary',
                                    })}
                                    to={`/forum/${post.id}/edit`}
                                >
                                    <Pencil aria-hidden="true" size={16} />
                                    Sửa
                                </Link>
                            )}
                            <ForumDeletePostButton
                                postId={post.id}
                                title={post.title}
                                onDeleted={() =>
                                    navigate('/forum', { replace: true })
                                }
                            />
                        </div>
                    )}
                    {isPublic && (
                        <div className="flex flex-wrap items-center gap-2 border-y border-line py-3">
                            <ForumReactionButtons
                                onChange={(next) => reaction.mutate(next)}
                                summary={post.reactions}
                            />
                            <a
                                href="#binh-luan"
                                aria-label={`${commentsQuery.data?.visibleCount ?? 0} bình luận`}
                                className={forumActionVariants()}
                            >
                                <MessageCircle
                                    size={14}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                <span className="tabular-nums">
                                    {commentsQuery.data?.visibleCount ?? 0}
                                </span>
                            </a>
                            <button
                                type="button"
                                onClick={() => void copyForumPostLink(postId)}
                                className={forumActionVariants()}
                            >
                                <Share
                                    size={14}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                Chia sẻ
                            </button>
                            <button
                                type="button"
                                disabled={!postId}
                                onClick={() => setReportOpen(true)}
                                aria-label="Báo cáo"
                                title="Báo cáo bài viết"
                                className={forumActionVariants({
                                    iconOnly: true,
                                })}
                            >
                                <Flag
                                    size={14}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    )}
                    {postId && (
                        <ReportDialog
                            isOpen={reportOpen}
                            targetType="FORUM_POST"
                            targetId={postId}
                            targetLabel={post?.title}
                            onClose={() => setReportOpen(false)}
                        />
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
                    <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-label text-muted">
                        Bình luận sẽ mở khi bài được duyệt.
                    </p>
                )}
            </div>
        </PageWithAside>
    );
}
