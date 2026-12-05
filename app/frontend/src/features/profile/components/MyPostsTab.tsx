import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Skeleton } from '@/components/common/Skeleton';
import { ForumPostStatusBadge } from '@/features/forum/components/ForumPostStatusBadge';
import { useMyForumPosts } from '@/features/forum/forum.hooks';

export function MyPostsTab() {
    const query = useMyForumPosts(true);
    if (query.isPending) return <Skeleton className="h-32" />;
    if (query.isError)
        return (
            <div role="alert" className="text-neg">
                Không tải được bài viết.{' '}
                <button
                    type="button"
                    onClick={() => void query.refetch()}
                    className="underline"
                >
                    Thử lại
                </button>
            </div>
        );
    const posts = query.data.pages.flatMap((page) => page.items ?? []);
    if (!posts.length)
        return (
            <EmptyState
                title="Chưa có bài viết"
                description="Bài viết của bạn sẽ xuất hiện tại đây."
                action={
                    <Link
                        className="text-label font-semibold text-accent-ink"
                        to="/forum/new"
                    >
                        Viết bài mới
                    </Link>
                }
            />
        );
    return (
        <div className="space-y-3">
            {posts.map((post) => (
                <article
                    key={post.id}
                    className="rounded-xl border border-line bg-surface p-4"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="min-w-0 flex-1 font-semibold text-strong">
                            {post.id ? (
                                <Link
                                    className="hover:text-accent-ink"
                                    to={`/forum/${post.id}`}
                                >
                                    {post.title || 'Bài viết'}
                                </Link>
                            ) : (
                                post.title || 'Bài viết'
                            )}
                        </h2>
                        {post.status && (
                            <ForumPostStatusBadge status={post.status} />
                        )}
                    </div>
                    {post.excerpt && (
                        <p className="mt-1 line-clamp-2 text-label text-muted">
                            {post.excerpt}
                        </p>
                    )}
                </article>
            ))}
            {query.hasNextPage && (
                <Button
                    variant="secondary"
                    disabled={query.isFetchingNextPage}
                    onClick={() => void query.fetchNextPage()}
                >
                    {query.isFetchingNextPage ? 'Đang tải...' : 'Xem thêm'}
                </Button>
            )}
        </div>
    );
}
