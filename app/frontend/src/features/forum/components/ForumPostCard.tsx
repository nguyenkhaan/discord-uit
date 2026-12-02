import { Clock, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ForumAuthor } from '@/features/forum/components/ForumAuthor';
import { ForumTopicTags } from '@/features/forum/components/ForumTopicTags';
import type { ForumPostSummary } from '@/features/forum/forum.type';
import { formatForumTime } from '@/features/forum/forum.utils';

interface ForumPostCardProps {
    post: ForumPostSummary;
}

/** Một bài trong danh sách: nội dung bên trái, số bình luận và hoạt động gần nhất bên phải */
export function ForumPostCard({ post }: ForumPostCardProps) {
    const commentCount = post.commentCount ?? 0;

    return (
        <article className="relative flex gap-4 rounded-xl border border-line-subtle bg-surface p-4 transition-colors focus-within:ring-2 focus-within:ring-focus hover:border-line-brand sm:p-5">
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="min-w-0 text-lg font-bold text-heading">
                        {/* Cả thẻ bấm được nhờ after:absolute */}
                        <Link
                            className="outline-none after:absolute after:inset-0 hover:text-brand"
                            to={`/forum/${post.id}`}
                        >
                            {post.title}
                        </Link>
                    </h2>
                    {post.mine && (
                        <span className="rounded-md bg-brand-subtle px-2 py-0.5 text-xs font-medium text-brand">
                            Của bạn
                        </span>
                    )}
                </div>
                {post.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-body-sm text-muted">
                        {post.excerpt}
                    </p>
                )}
                <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <ForumAuthor
                        anonymous={post.anonymous}
                        createdAt={post.createdAt}
                        name={post.authorName}
                    />
                    <ForumTopicTags isLinkable topics={post.topics} />
                </div>
                {/* Trên màn hình nhỏ, số liệu nằm dưới */}
                <p className="mt-3 flex items-center gap-4 text-caption text-muted sm:hidden">
                    <span className="inline-flex items-center gap-1">
                        <MessageSquare
                            aria-hidden="true"
                            className="size-3.5"
                        />
                        {commentCount} bình luận
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Clock aria-hidden="true" className="size-3.5" />
                        {formatForumTime(post.lastActivityAt)}
                    </span>
                </p>
            </div>

            <dl className="hidden w-32 shrink-0 flex-col items-end justify-center gap-2 border-l border-line-subtle pl-4 text-right sm:flex">
                <div>
                    <dt className="sr-only">Bình luận</dt>
                    <dd className="flex items-center justify-end gap-1.5 text-lg font-bold text-heading">
                        <MessageSquare
                            aria-hidden="true"
                            className="size-4 text-muted"
                        />
                        {commentCount}
                    </dd>
                </div>
                <div>
                    <dt className="text-caption text-muted">Hoạt động</dt>
                    <dd className="text-sm text-foreground-secondary">
                        <time dateTime={post.lastActivityAt}>
                            {formatForumTime(post.lastActivityAt)}
                        </time>
                    </dd>
                </div>
            </dl>
        </article>
    );
}
