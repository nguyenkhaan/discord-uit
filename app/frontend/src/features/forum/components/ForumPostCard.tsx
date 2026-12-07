import {
    Ellipsis,
    Flag,
    Link2,
    MessageCircle,
    Pencil,
    Share,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    DropdownMenu,
    type DropdownMenuItem,
} from '@/components/common/DropdownMenu';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
import { forumActionVariants } from '@/features/forum/components/forumActionVariants';
import { usePostReactionMutation } from '@/features/forum/forum-reaction.hooks';
import type { ForumPostSummary } from '@/features/forum/forum.type';
import { coverPositionClass } from '@/features/forum/forum-image.utils';
import { copyForumPostLink } from '@/features/forum/forum-link';
import { formatForumTime } from '@/features/forum/forum.utils';
import { ReportDialog } from '@/features/report/components/ReportDialog';
import { cn } from '@/lib/utils';

interface ForumPostCardProps {
    post: ForumPostSummary;
}

/** Một bài trong feed (`.frow`): tác giả, tiêu đề, trích đoạn và hàng hành động. */
export function ForumPostCard({ post }: ForumPostCardProps) {
    const navigate = useNavigate();
    const [reportOpen, setReportOpen] = useState(false);
    const postId = post.id ?? '';
    const reaction = usePostReactionMutation(postId);
    const href = `/forum/${postId}`;
    const author = post.authorName || 'Thành viên';
    const topics = post.topics ?? [];
    const menuItems: DropdownMenuItem[] = [
        {
            key: 'copy',
            label: 'Sao chép liên kết',
            icon: Link2,
            onSelect: () => void copyForumPostLink(postId),
        },
        ...(post.mine
            ? [
                  {
                      key: 'edit',
                      label: 'Sửa bài',
                      icon: Pencil,
                      onSelect: () => navigate(`${href}/edit`),
                  },
              ]
            : []),
    ];

    return (
        <article className="relative rounded-xl border-b border-line p-4 transition-[background,box-shadow,border-color] focus-within:border-transparent focus-within:bg-surface focus-within:shadow-e1 hover:border-transparent hover:bg-surface hover:shadow-e1">
            <div className="flex items-center gap-2 text-label">
                <UserAvatar
                    name={author}
                    src={post.anonymous ? undefined : post.authorAvatarUrl}
                    size={24}
                    anonymous={post.anonymous}
                    className={post.anonymous ? 'text-[10px]' : undefined}
                />
                <span className="min-w-0 truncate font-semibold text-strong">
                    {author}
                </span>
                <span className="min-w-0 truncate text-faint">
                    {topics.map((topic) => ` · #${topic}`).join('')}
                    {post.createdAt && (
                        <>
                            {' · '}
                            <time dateTime={post.createdAt}>
                                {formatForumTime(post.createdAt)}
                            </time>
                        </>
                    )}
                </span>
                {post.mine && (
                    <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-accent-soft px-2 text-caption font-semibold text-accent-ink">
                        Của bạn
                    </span>
                )}
                <DropdownMenu
                    label="Tuỳ chọn bài viết"
                    items={menuItems}
                    triggerIcon={Ellipsis}
                    className="relative z-10 ml-auto text-faint"
                />
            </div>

            <div className="mt-2 flex flex-col gap-1.5">
                <h2 className="text-[17px] leading-[1.4] font-semibold text-strong">
                    {/* Cả thẻ bấm được nhờ after:absolute; hàng hành động nằm trên lớp này. */}
                    <Link
                        className="outline-none after:absolute after:inset-0 after:rounded-xl hover:text-accent-ink"
                        to={href}
                    >
                        {post.title}
                    </Link>
                </h2>
                {post.excerpt && (
                    <p className="line-clamp-2 text-section text-muted">
                        {post.excerpt}
                    </p>
                )}
                {post.coverImageUrl && <img src={post.coverImageUrl} alt="" onError={(event) => { event.currentTarget.hidden = true; }} className={cn('mt-2 h-[300px] w-full rounded-lg object-cover', coverPositionClass(post.coverPosition))} />}
            </div>

            <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2">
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
        </article>
    );
}
