import {
    ArrowDown,
    ArrowUp,
    Bookmark,
    Ellipsis,
    Flag,
    Link2,
    MessageCircle,
    Share,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { UserAvatar } from '@/components/common/UserAvatar';
import { forumActionVariants } from '@/features/forum/components/forumActionVariants';
import { copyForumPostLink } from '@/features/forum/forum-link';
import type { ForumPostSummary } from '@/features/forum/forum.type';
import { formatForumTime } from '@/features/forum/forum.utils';
import { cn } from '@/lib/utils';

/** Bài diễn đàn trong feed Trang chủ (U01): thẻ có header tác giả, nội dung và hàng hành động. */
export function HomeFeedPost({ post }: { post: ForumPostSummary }) {
    const postId = post.id ?? '';
    const href = `/forum/${postId}`;
    const author = post.authorName || 'Thành viên';
    const topic = post.topics?.[0];

    return (
        <Card as="article" padding="none" className="relative overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 pt-4 pb-2.5">
                <UserAvatar
                    name={author}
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
            <div className="relative z-10 flex items-center gap-2 px-5 py-3">
                <Link
                    to={href}
                    aria-label="Bình chọn trong bài viết"
                    className={cn(forumActionVariants(), 'gap-1 px-2.5')}
                >
                    <ArrowUp size={14} strokeWidth={1.6} aria-hidden="true" />
                    <ArrowDown size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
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
                    disabled
                    aria-label="Báo cáo"
                    title="Báo cáo (sắp có)"
                    className={forumActionVariants({ iconOnly: true })}
                >
                    <Flag size={14} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    disabled
                    aria-label="Lưu bài viết"
                    title="Lưu bài viết (sắp có)"
                    className="ml-auto grid size-8 place-items-center rounded-lg text-faint disabled:cursor-not-allowed"
                >
                    <Bookmark size={16} strokeWidth={1.6} aria-hidden="true" />
                </button>
            </div>
        </Card>
    );
}
