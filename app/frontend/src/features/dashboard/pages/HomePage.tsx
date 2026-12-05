import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { useAuth } from '@/context/useAuth';
import {
    HomeLiveCallCard,
    HomeMyContent,
} from '@/features/dashboard/components/HomeAside';
import { HomeDocumentPost } from '@/features/dashboard/components/HomeDocumentPost';
import { HomeFeedPost } from '@/features/dashboard/components/HomeFeedPost';
import { HomeStoriesRow } from '@/features/dashboard/components/HomeStoriesRow';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import {
    useMySubmissionsQuery,
    usePublicDocumentsQuery,
} from '@/features/documents/document.hooks';
import type { PublicDocument } from '@/features/documents/document.type';
import { useForumFeed, useMyForumPosts } from '@/features/forum/forum.hooks';
import type { ForumPostSummary } from '@/features/forum/forum.type';
import { CreateServerModal } from '@/features/server/components/CreateServerModal';
import { useServerList } from '@/features/server/server.hooks';

type FeedItem =
    | { kind: 'post'; at: number; post: ForumPostSummary }
    | { kind: 'document'; at: number; document: PublicDocument };

function timeOf(value: string | null | undefined) {
    const time = value ? Date.parse(value) : NaN;
    return Number.isNaN(time) ? 0 : time;
}

/** Trộn bài viết và tài liệu mới duyệt theo thời gian, mới nhất trước. */
function mergeFeed(
    posts: ForumPostSummary[],
    documents: PublicDocument[]
): FeedItem[] {
    return [
        ...posts.map((post): FeedItem => ({
            kind: 'post',
            at: timeOf(post.createdAt),
            post,
        })),
        ...documents.map((document): FeedItem => ({
            kind: 'document',
            at: timeOf(document.publishedAt),
            document,
        })),
    ].sort((a, b) => b.at - a.at);
}

function FeedSkeleton() {
    return (
        <Card padding="none" className="px-5 py-4">
            <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-48" />
                </div>
            </div>
            <Skeleton className="mt-4 h-5 w-3/4" />
            <Skeleton className="mt-2 h-4 w-full" />
            <div className="mt-4 flex gap-2">
                <Skeleton className="h-9 w-16 rounded-full" />
                <Skeleton className="h-9 w-16 rounded-full" />
            </div>
        </Card>
    );
}

export default function HomePage() {
    const { user } = useAuth();
    const [creating, setCreating] = useState(false);
    const servers = useServerList();
    const overview = useHomeOverview();
    const feed = useForumFeed({ q: '', topics: [], sort: 'NEWEST' });
    const documents = usePublicDocumentsQuery({ limit: 4 });
    const submissions = useMySubmissionsQuery();
    const myPosts = useMyForumPosts(Boolean(user));

    const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
    const personalPosts =
        myPosts.data?.pages.flatMap((page) => page.items ?? []) ?? [];
    const liveIds = new Set(overview.data?.callingServerIds ?? []);
    const liveServer = servers.data?.find(
        (server) => server.id && liveIds.has(server.id)
    );
    const liveCall = liveServer?.id
        ? overview.data?.activeCalls?.find(
              (call) => call.serverId === liveServer.id
          )
        : undefined;
    const items = mergeFeed(posts, documents.data ?? []);

    const aside = (
        <>
            {liveServer && (
                <HomeLiveCallCard server={liveServer} activeCall={liveCall} />
            )}
            <HomeMyContent
                submissions={submissions.data ?? []}
                posts={personalPosts}
                isPending={
                    submissions.isPending ||
                    (Boolean(user) && myPosts.isPending)
                }
                isError={
                    submissions.isError || (Boolean(user) && myPosts.isError)
                }
            />
        </>
    );

    return (
        <>
            <PageWithAside aside={aside} width="wide">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-5">
                    <HomeStoriesRow
                        servers={servers.data ?? []}
                        onlinePeople={overview.data?.onlinePeople ?? []}
                        liveIds={liveIds}
                        isPending={servers.isPending}
                        isError={servers.isError}
                        onCreateServer={() => setCreating(true)}
                    />
                    {feed.isPending ? (
                        <>
                            <FeedSkeleton />
                            <FeedSkeleton />
                        </>
                    ) : feed.isError ? (
                        <Notice
                            tone="neg"
                            className="items-center justify-between"
                        >
                            <span>Không thể tải bài viết.</span>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => void feed.refetch()}
                            >
                                Thử lại
                            </Button>
                        </Notice>
                    ) : items.length === 0 ? (
                        <Card>
                            <EmptyState title="Chưa có bài viết" />
                        </Card>
                    ) : (
                        items.map((item) =>
                            item.kind === 'post' ? (
                                <HomeFeedPost
                                    key={`p-${item.post.id}`}
                                    post={item.post}
                                />
                            ) : (
                                <HomeDocumentPost
                                    key={`d-${item.document.documentId}`}
                                    document={item.document}
                                />
                            )
                        )
                    )}
                    {documents.isError && (
                        <Notice tone="neg">Không thể tải tài liệu mới.</Notice>
                    )}
                    {feed.hasNextPage && (
                        <Button
                            variant="secondary"
                            size="lg"
                            fullWidth
                            disabled={feed.isFetchingNextPage}
                            onClick={() => void feed.fetchNextPage()}
                        >
                            {feed.isFetchingNextPage
                                ? 'Đang tải…'
                                : 'Xem thêm bài viết'}
                        </Button>
                    )}
                </div>
            </PageWithAside>
            <CreateServerModal
                isOpen={creating}
                onClose={() => setCreating(false)}
            />
        </>
    );
}
