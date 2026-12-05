import { Link } from 'react-router-dom';

import { Skeleton } from '@/components/common/Skeleton';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
    countMyForumPosts,
    type MyForumPostCounts,
} from '@/features/forum/forum-feed.utils';
import { useRecentForumPosts } from '@/features/forum/forum-recent.hooks';
import { useMyForumPosts } from '@/features/forum/forum.hooks';
import { cn } from '@/lib/utils';

const STAT_ITEMS: ReadonlyArray<{
    status: keyof MyForumPostCounts;
    label: string;
    tone: string;
}> = [
    { status: 'APPROVED', label: 'Đã đăng', tone: 'text-pos' },
    { status: 'PENDING_REVIEW', label: 'Chờ duyệt', tone: 'text-warn' },
    { status: 'REJECTED', label: 'Từ chối', tone: 'text-neg' },
];

function MyPostStats() {
    const mine = useMyForumPosts(true);
    const counts = countMyForumPosts(
        mine.data?.pages.flatMap((page) => page.items ?? []) ?? []
    );

    return (
        <section aria-labelledby="forum-my-posts">
            <h2
                id="forum-my-posts"
                className="mb-3 text-section font-semibold text-strong"
            >
                Bài của tôi
            </h2>
            <div className="flex gap-2">
                {STAT_ITEMS.map(({ status, label, tone }) => (
                    <Link
                        key={status}
                        to="/settings?tab=posts"
                        className="flex min-w-0 flex-1 flex-col rounded-xl border border-line bg-surface px-3 py-2.5 transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        {mine.isPending ? (
                            <Skeleton className="my-1 h-6 w-8" />
                        ) : (
                            <span
                                className={cn(
                                    'text-[22px] leading-tight font-bold tabular-nums',
                                    tone
                                )}
                            >
                                {counts[status]}
                            </span>
                        )}
                        <span className="text-caption text-faint">{label}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function RecentPosts() {
    const { posts, clear } = useRecentForumPosts();

    return (
        <section aria-labelledby="forum-recent-posts">
            <div className="mb-3 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                    <h2
                        id="forum-recent-posts"
                        className="text-section font-semibold text-strong"
                    >
                        Bài viết gần đây
                    </h2>
                    <p className="text-caption text-faint">
                        Gần đây trên thiết bị này
                    </p>
                </div>
                {posts.length > 0 && (
                    <button
                        type="button"
                        onClick={clear}
                        className="text-caption text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        Xoá
                    </button>
                )}
            </div>
            {posts.length === 0 ? (
                <p className="text-caption text-faint">
                    Các bài bạn đã xem sẽ hiện ở đây.
                </p>
            ) : (
                <ul>
                    {posts.map((post) => (
                        <li
                            key={post.id}
                            className="border-b border-rule py-2.5"
                        >
                            <Link
                                to={`/forum/${post.id}`}
                                className="group flex flex-col gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <span className="flex items-center gap-1.5 text-caption text-faint">
                                    <UserAvatar
                                        name={post.authorName ?? 'Thành viên'}
                                        size={16}
                                        anonymous={post.anonymous}
                                        className={
                                            post.anonymous
                                                ? 'text-[7px]'
                                                : undefined
                                        }
                                    />
                                    {post.topic ? `#${post.topic}` : 'Diễn đàn'}
                                </span>
                                <span className="line-clamp-2 text-label font-semibold text-strong group-hover:text-accent-ink">
                                    {post.title}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

/** Cột phải của Diễn đàn (U06): thống kê bài của tôi và bài đã xem gần đây. */
export function ForumFeedAside() {
    return (
        <>
            <MyPostStats />
            <RecentPosts />
        </>
    );
}
