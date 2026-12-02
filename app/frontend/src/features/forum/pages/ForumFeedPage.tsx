import { PenSquare } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { ForumFilterPanel } from '@/features/forum/components/ForumFilterPanel';
import { ForumListStates } from '@/features/forum/components/ForumListStates';
import { ForumPostCard } from '@/features/forum/components/ForumPostCard';
import { useForumFeed } from '@/features/forum/forum.hooks';
import type { ForumPostFilter } from '@/features/forum/forum.type';
import {
    isForumPostSort,
    normalizeForumTopic,
} from '@/features/forum/forum.utils';

/** U08 — Diễn đàn: bài đã duyệt, lọc ở cột bên phải. Bộ lọc nằm trên URL */
export default function ForumFeedPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const q = searchParams.get('q') ?? '';
    const sortParam = searchParams.get('sort');
    const sort = isForumPostSort(sortParam) ? sortParam : 'NEWEST';
    const topicsKey = searchParams.getAll('topic').join('\n');
    const filter = useMemo<ForumPostFilter>(
        () => ({
            q,
            sort,
            topics: topicsKey
                .split('\n')
                .map(normalizeForumTopic)
                .filter((topic): topic is string => topic !== null),
        }),
        [q, sort, topicsKey]
    );

    const updateFilter = useCallback(
        (next: Partial<ForumPostFilter>) => {
            setSearchParams(
                (current) => {
                    const params = new URLSearchParams(current);
                    if (next.q !== undefined) {
                        if (next.q) params.set('q', next.q);
                        else params.delete('q');
                    }
                    if (next.sort !== undefined) {
                        if (next.sort === 'NEWEST') params.delete('sort');
                        else params.set('sort', next.sort);
                    }
                    if (next.topics !== undefined) {
                        params.delete('topic');
                        next.topics.forEach((topic) =>
                            params.append('topic', topic)
                        );
                    }
                    return params;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    const feed = useForumFeed(filter);
    const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
    const total = feed.data?.pages[0]?.totalElements ?? 0;
    const isFiltering = filter.q !== '' || filter.topics.length > 0;

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-heading sm:text-[28px]">
                        Diễn đàn
                    </h1>
                    <p className="mt-1 text-body-sm text-muted">
                        Trao đổi, thảo luận và chia sẻ kinh nghiệm cùng cộng
                        đồng UIT. Bạn có thể đăng bài và bình luận ẩn danh.
                    </p>
                </div>
                <Link
                    className={buttonVariants({ size: 'compact' })}
                    to="/forum/new"
                >
                    <PenSquare aria-hidden="true" className="size-4" />
                    Viết bài mới
                </Link>
            </header>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                {/* Trên màn hình nhỏ, bộ lọc nằm trên danh sách */}
                <aside
                    aria-label="Tìm kiếm và lọc bài viết"
                    className="lg:order-2"
                >
                    <div className="lg:sticky lg:top-20">
                        <ForumFilterPanel
                            filter={filter}
                            onChange={updateFilter}
                        />
                    </div>
                </aside>

                <section
                    aria-label="Danh sách bài viết"
                    className="min-w-0 lg:order-1"
                >
                    {!feed.isPending && !feed.isError && (
                        <p
                            aria-live="polite"
                            className="mb-3 text-body-sm text-muted"
                        >
                            {total} bài viết
                        </p>
                    )}
                    <ForumListStates
                        emptyMessage={
                            isFiltering
                                ? 'Không có bài viết nào khớp bộ lọc.'
                                : 'Chưa có bài viết nào. Hãy là người đầu tiên đăng bài!'
                        }
                        hasMore={feed.hasNextPage}
                        isEmpty={posts.length === 0}
                        isError={feed.isError}
                        isLoading={feed.isPending}
                        isLoadingMore={feed.isFetchingNextPage}
                        onLoadMore={() => void feed.fetchNextPage()}
                        onRetry={() => void feed.refetch()}
                    >
                        {posts.map((post) => (
                            <ForumPostCard key={post.id} post={post} />
                        ))}
                    </ForumListStates>
                </section>
            </div>
        </div>
    );
}
