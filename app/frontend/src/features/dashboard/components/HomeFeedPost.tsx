import {
    Ellipsis,
    Flag,
    Link2,
    MessageCircle,
    Share,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
import { forumActionVariants } from '@/features/forum/components/forumActionVariants';
import { copyForumPostLink } from '@/features/forum/forum-link';
import { usePostReactionMutation } from '@/features/forum/forum-reaction.hooks';
import type { ForumPostSummary } from '@/features/forum/forum.type';
import { coverPositionClass } from '@/features/forum/forum-image.utils';
import { formatForumTime } from '@/features/forum/forum.utils';
import { ReportDialog } from '@/features/report/components/ReportDialog';
import { cn } from '@/lib/utils';

/** Bài diễn đàn trong feed Trang chủ (U01): thẻ có header tác giả, nội dung và hàng hành động. */
export function HomeFeedPost({ post }: { post: ForumPostSummary }) {
    const [reportOpen, setReportOpen] = useState(false);
    const postId = post.id ?? '';
    const reaction = usePostReactionMutation(postId);
    const href = `/forum/${postId}`;
    const author = post.authorName || 'Thành viên';
    const topic = post.topics?.[0];

    return (
        <Card as="article" padding="none" className="relative overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 pt-4 pb-2.5">
                <UserAvatar
                    name={author}
                    src={post.anonymous ? undefined : post.authorAvatarUrl}
                    size={36}
                    anonymous={post.anonymous}
                    className={post.anonymous ? 'text-caption' : undefined}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body font-semibold text-strong">
                        {author}
                    </span>
                    <span className="truncate text-caption text-faint">
                        {topic && (
                            <>
                                đăng trong{' '}
                                <Link
                                    to={`/forum?topic=${encodeURIComponent(topic)}`}
                                    className="relative z-10 text-accent-ink hover:underline"
                                >
                                    #{topic}
                                </Link>
                                {' · '}
                            </>
                        )}
                        {post.createdAt && (
                            <time dateTime={post.createdAt}>
                                {formatForumTime(post.createdAt)}
                            </time>
                        )}
                    </span>
                </div>
                <DropdownMenu
                    label="Tuỳ chọn bài viết"
                    triggerIcon={Ellipsis}
                    className="relative z-10 text-faint"
                    items={[
                        {
                            key: 'copy',
                            label: 'Sao chép liên kết',
                            icon: Link2,
                            onSelect: () => void copyForumPostLink(postId),
                        },
                    ]}
                />
            </div>
            <div className="px-5 pb-3">
                <h2 className="line-clamp-2 text-[17px] leading-[1.35] font-semibold text-strong">
                    {/* Cả thẻ bấm được nhờ after:absolute; các nút nằm trên lớp này. */}
                    <Link
                        to={href}
                        className="outline-none after:absolute after:inset-0 hover:text-accent-ink focus-visible:underline"
                    >
                        {post.title}
                    </Link>
                </h2>
                {post.excerpt && (
                    <p className="mt-1 line-clamp-2 text-body text-muted">
                        {post.excerpt}
                    </p>
                )}
            </div>
            {post.coverImageUrl && <img src={post.coverImageUrl} alt="" className={cn('h-[300px] w-full object-cover', coverPositionClass(post.coverPosition))} />}
            <div className="relative z-10 flex items-center gap-2 px-5 py-3">
                <ForumReactionButtons
                    summary={post.reactions}
                    disabled={!postId || reaction.isPending}
                    onChange={(next) => reaction.mutate(next)}
                />
                <Link
                    to={`${href}#binh-luan`}
                    aria-label={`${post.commentCount ?? 0} bình luận`}
                    className={forumActionVariants()}
                >
                    <MessageCircle
                        size={14}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                    <span className="tabular-nums">
                        {post.commentCount ?? 0}
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => void copyForumPostLink(postId)}
                    className={forumActionVariants()}
                >
                    <Share size={14} strokeWidth={1.6} aria-hidden="true" />
                    Chia sẻ
                </button>
                <button
                    type="button"
                    disabled={!postId}
                    onClick={() => setReportOpen(true)}
                    aria-label="Báo cáo"
                    title="Báo cáo bài viết"
                    className={forumActionVariants({ iconOnly: true })}
                >
                    <Flag size={14} strokeWidth={1.6} aria-hidden="true" />
                </button>
            </div>
            {postId && (
                <ReportDialog
                    isOpen={reportOpen}
                    targetType="FORUM_POST"
                    targetId={postId}
                    targetLabel={post.title}
                    onClose={() => setReportOpen(false)}
                />
            )}
        </Card>
    );
}
