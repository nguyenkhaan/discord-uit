import { FileText, MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Pill } from '@/components/common/Pill';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { useAuth } from '@/context/useAuth';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import {
    useMySubmissionsQuery,
    usePublicDocumentsQuery,
} from '@/features/documents/document.hooks';
import { useForumFeed, useMyForumPosts } from '@/features/forum/forum.hooks';
import { CreateServerModal } from '@/features/server/components/CreateServerModal';
import { useServerList } from '@/features/server/server.hooks';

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
    const live = new Set(overview.data?.callingServerIds ?? []);
    const liveServer = servers.data?.find(
        (server) => server.id && live.has(server.id)
    );
    const aside = (
        <>
            {liveServer && (
                <div className="overflow-hidden rounded-xl border border-card bg-surface shadow-e1">
                    <PlaceholderPic
                        seed={liveServer.id ?? ''}
                        className="h-[110px] w-full"
                    />
                    <div className="p-4">
                        <span className="rounded bg-neg-fill px-2 py-1 text-caption font-bold text-on-accent">
                            LIVE
                        </span>
                        <p className="mt-2 font-semibold text-strong">
                            {liveServer.name}
                        </p>
                        <Link
                            to={`/servers/${liveServer.id}/call`}
                            target={'_blank'}
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex h-8 items-center rounded-lg bg-accent px-3 text-label text-on-accent hover:bg-accent-hover"
                        >
                            Tham gia
                        </Link>
                    </div>
                </div>
            )}
            <section>
                <h2 className="mb-3 text-section font-semibold text-strong">
                    Tiếp tục xem
                </h2>
                <EmptyState title="Chưa có tài liệu đang xem" />
            </section>
            <section>
                <h2 className="mb-3 text-section font-semibold text-strong">
                    Nội dung của tôi
                </h2>
                {submissions.isPending || (user && myPosts.isPending) ? (
                    <Skeleton className="h-20" />
                ) : submissions.isError || (user && myPosts.isError) ? (
                    <p className="text-label text-neg">
                        Không thể tải nội dung của bạn.
                    </p>
                ) : !(submissions.data?.length || personalPosts.length) ? (
                    <EmptyState title="Chưa có nội dung" />
                ) : (
                    <div className="space-y-3">
                        {(submissions.data ?? []).slice(0, 3).map((item) => (
                            <div
                                key={item.submissionId ?? item.documentId}
                                className="flex items-center gap-3"
                            >
                                <FileText
                                    size={32}
                                    className="shrink-0 text-muted"
                                />
                                <span className="line-clamp-2 min-w-0 flex-1 text-caption font-medium text-strong">
                                    {item.title}
                                </span>
                                <Pill
                                    tone={
                                        item.submissionStatus === 'APPROVED'
                                            ? 'pos'
                                            : item.submissionStatus ===
                                                'REJECTED'
                                              ? 'neg'
                                              : 'warn'
                                    }
                                >
                                    {item.submissionStatus === 'APPROVED'
                                        ? 'Đã duyệt'
                                        : item.submissionStatus === 'REJECTED'
                                          ? 'Bị từ chối'
                                          : 'Chờ duyệt'}
                                </Pill>
                            </div>
                        ))}
                        {personalPosts.slice(0, 3).map((post) => (
                            <Link
                                key={post.id}
                                to={`/forum/${post.id}`}
                                className="flex items-center gap-3"
                            >
                                <MessageCircle
                                    size={32}
                                    className="shrink-0 text-muted"
                                />
                                <span className="line-clamp-2 min-w-0 flex-1 text-caption text-strong">
                                    {post.title}
                                </span>
                                <Pill
                                    tone={
                                        post.status === 'APPROVED'
                                            ? 'pos'
                                            : post.status === 'REJECTED'
                                              ? 'neg'
                                              : 'warn'
                                    }
                                >
                                    {post.status === 'APPROVED'
                                        ? 'Đã duyệt'
                                        : post.status === 'REJECTED'
                                          ? 'Bị từ chối'
                                          : 'Chờ duyệt'}
                                </Pill>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
    return (
        <>
            <PageWithAside aside={aside} width="wide">
                <div className="mx-auto max-w-[1200px] space-y-5">
                    <div className="overflow-x-auto rounded-xl border border-card bg-surface px-5 py-4 shadow-e1">
                        <div className="flex w-max gap-5">
                            <button
                                type="button"
                                onClick={() => setCreating(true)}
                                className="flex w-[72px] flex-col items-center gap-1.5 text-caption text-muted"
                            >
                                <span className="grid size-[70px] place-items-center rounded-full border-2 border-dashed border-control text-accent-ink">
                                    <Plus size={22} />
                                </span>
                                Tạo server
                            </button>
                            {servers.isPending ? (
                                <Skeleton className="size-[70px] rounded-full" />
                            ) : servers.isError ? (
                                <p className="text-label text-neg">
                                    Không thể tải server.
                                </p>
                            ) : (
                                (servers.data ?? []).map((server) => (
                                    <Link
                                        key={server.id}
                                        to={`/servers/${server.id}`}
                                        className="flex w-[72px] flex-col items-center gap-1.5 text-caption text-muted"
                                    >
                                        <span
                                            className={`relative rounded-full border-2 p-[3px] ${server.id && live.has(server.id) ? 'border-neg-fill' : 'border-line'}`}
                                        >
                                            {server.groupImageUrl ? (
                                                <img
                                                    alt=""
                                                    src={server.groupImageUrl}
                                                    className="size-[60px] rounded-[17px] object-cover"
                                                />
                                            ) : (
                                                <PlaceholderPic
                                                    seed={server.id ?? ''}
                                                    variant="server"
                                                    className="size-[60px] rounded-[17px]"
                                                />
                                            )}
                                            {server.id &&
                                                live.has(server.id) && (
                                                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded bg-neg-fill px-1 text-[10px] font-extrabold text-on-accent">
                                                        LIVE
                                                    </span>
                                                )}
                                        </span>
                                        <span className="max-w-full truncate">
                                            {server.name}
                                        </span>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                    {feed.isPending ? (
                        <Skeleton className="h-52 rounded-xl" />
                    ) : feed.isError ? (
                        <div
                            role="alert"
                            className="rounded-xl bg-surface p-6 text-neg"
                        >
                            Không thể tải bài viết.
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="rounded-xl bg-surface">
                            <EmptyState title="Chưa có bài viết" />
                        </div>
                    ) : (
                        posts.map((post) => (
                            <article
                                key={post.id}
                                className="overflow-hidden rounded-xl border border-card bg-surface shadow-e1"
                            >
                                <div className="flex items-center gap-2.5 px-5 pt-4">
                                    <UserAvatar
                                        name={post.authorName ?? 'Ẩn danh'}
                                        anonymous={post.anonymous}
                                        size={36}
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-strong">
                                            {post.anonymous
                                                ? 'Ẩn danh'
                                                : (post.authorName ??
                                                  'Thành viên')}
                                        </p>
                                        <p className="text-caption text-faint">
                                            {post.topics
                                                ?.map((t) => `#${t}`)
                                                .join(' ')}
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    to={`/forum/${post.id}`}
                                    className="block px-5 py-3"
                                >
                                    <h2 className="line-clamp-2 text-[17px] leading-[1.35] font-semibold text-strong">
                                        {post.title}
                                    </h2>
                                    <p className="mt-1 line-clamp-2 text-muted">
                                        {post.excerpt}
                                    </p>
                                </Link>
                                <div className="flex gap-2 px-5 pb-4 text-caption text-muted">
                                    <MessageCircle size={14} />
                                    {post.commentCount ?? 0}
                                </div>
                            </article>
                        ))
                    )}
                    {feed.hasNextPage && (
                        <button
                            type="button"
                            onClick={() => void feed.fetchNextPage()}
                            disabled={feed.isFetchingNextPage}
                            className="w-full rounded-lg border border-control bg-surface px-4 py-2 text-default hover:bg-hovered disabled:opacity-50"
                        >
                            {feed.isFetchingNextPage
                                ? 'Đang tải...'
                                : 'Xem thêm bài viết'}
                        </button>
                    )}
                    {documents.isPending && (
                        <Skeleton className="h-36 rounded-xl" />
                    )}
                    {documents.isError && (
                        <p
                            role="alert"
                            className="rounded-xl bg-surface p-5 text-neg"
                        >
                            Không thể tải tài liệu.
                        </p>
                    )}
                    {(documents.data ?? []).map((doc) => (
                        <article
                            key={doc.documentId}
                            className="rounded-xl border border-card bg-surface p-5 shadow-e1"
                        >
                            <div className="flex items-start gap-4">
                                <span className="grid h-24 w-[72px] shrink-0 place-items-center rounded-lg border border-line bg-raised text-muted">
                                    <FileText size={32} />
                                </span>
                                <div className="min-w-0">
                                    <Link
                                        to={`/documents/${doc.slug}`}
                                        className="line-clamp-2 text-[17px] font-semibold text-strong hover:underline"
                                    >
                                        {doc.title}
                                    </Link>
                                    <p className="mt-1 line-clamp-2 text-muted">
                                        {doc.description}
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </PageWithAside>
            <CreateServerModal
                isOpen={creating}
                onClose={() => setCreating(false)}
            />
        </>
    );
}
