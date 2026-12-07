import {
    ArrowUp,
    Clock,
    MessageCircle,
    Pencil,
    Search,
    X,
} from 'lucide-react';
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { Chip } from '@/components/common/Chip';
import { Input } from '@/components/common/Input';
import { Tabs, type TabItem } from '@/components/common/Tabs';
import { PageWithAside } from '@/components/layout/PageWithAside';
import { ForumFeedAside } from '@/features/forum/components/ForumFeedAside';
import { ForumListStates } from '@/features/forum/components/ForumListStates';
import { ForumPostCard } from '@/features/forum/components/ForumPostCard';
import {
    buildForumTopicChips,
    forumFeedTabSort,
    parseForumFeedTab,
    parseForumTopicParams,
    toggleForumTopic,
    type ForumFeedTab,
} from '@/features/forum/forum-feed.utils';
import {
    useForumFeed,
    usePopularForumTopics,
} from '@/features/forum/forum.hooks';
import type { ForumPostFilter } from '@/features/forum/forum.type';

const MAX_TOPIC_CHIPS = 6;
const SEARCH_DEBOUNCE_MS = 300;

const TAB_DEFINITIONS: ReadonlyArray<
    Pick<TabItem<ForumFeedTab>, 'value' | 'label' | 'icon'>
> = [
    { value: 'newest', label: 'Mới nhất', icon: Clock },
    { value: 'hot', label: 'Sôi nổi', icon: ArrowUp },
    { value: 'unanswered', label: 'Chưa có trả lời', icon: MessageCircle },
];

/** U06 — Diễn đàn: bài đã duyệt; chủ đề, tab và từ khoá nằm trên URL. */
export default function ForumFeedPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const q = searchParams.get('q') ?? '';
    const tab = parseForumFeedTab(searchParams.get('tab'));
    const topicsKey = searchParams.getAll('topic').join('\n');
    const topics = useMemo(
        () => parseForumTopicParams(topicsKey ? topicsKey.split('\n') : []),
        [topicsKey]
    );
    const filter = useMemo<ForumPostFilter>(
        () => ({
            q,
            sort: forumFeedTabSort(tab),
            topics,
            unanswered: tab === 'unanswered',
        }),
        [q, tab, topics]
    );

    const updateParams = useCallback(
        (update: (params: URLSearchParams) => void) => {
            setSearchParams(
                (current) => {
                    const params = new URLSearchParams(current);
                    update(params);
                    return params;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    // Ô tìm kiếm: gõ xong 300ms mới ghi lên URL (và gọi API)
    const [searchInput, setSearchInput] = useState(q);
    const [previousQ, setPreviousQ] = useState(q);
    if (previousQ !== q) {
        // URL đổi từ nơi khác (vd bấm "Xoá từ khoá") thì cập nhật lại ô
        setPreviousQ(q);
        if (q !== searchInput.trim()) setSearchInput(q);
    }
    useEffect(() => {
        const term = searchInput.trim();
        if (term === q) return;
        const timer = window.setTimeout(() => {
            updateParams((params) => {
                if (term) params.set('q', term);
                else params.delete('q');
            });
        }, SEARCH_DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [searchInput, q, updateParams]);

    function setTopics(next: string[]) {
        updateParams((params) => {
            params.delete('topic');
            next.forEach((topic) => params.append('topic', topic));
        });
    }

    function toggleTopic(topic: string) {
        setTopics(toggleForumTopic(topics, topic));
    }

    function setTab(next: ForumFeedTab) {
        updateParams((params) => {
            if (next === 'newest') params.delete('tab');
            else params.set('tab', next);
        });
    }

    const popular = usePopularForumTopics();
    const chipTopics = useMemo(
        () =>
            buildForumTopicChips(popular.data ?? [], topics, MAX_TOPIC_CHIPS),
        [popular.data, topics]
    );

    const feed = useForumFeed(filter);
    const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
    const isFiltering = q !== '' || topics.length > 0 || tab === 'unanswered';

    const list: ReactNode = (
        <ForumListStates
            emptyMessage={
                isFiltering
                    ? 'Không có bài viết nào khớp bộ lọc.'
                    : 'Chưa có bài viết nào. Hãy là người đầu tiên đăng bài!'
            }
            emptyAction={
                !isFiltering && (
                    <Link to="/forum/new" className={buttonVariants()}>
                        Viết bài
                    </Link>
                )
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
    );

    return (
        <PageWithAside width="desktop" aside={<ForumFeedAside />}>
            <div className="flex flex-col gap-4">
                <header className="flex flex-wrap items-center gap-3">
                    <h1 className="min-w-0 flex-1 text-title text-strong">
                        Diễn đàn
                    </h1>
                    <div className="order-last w-full sm:order-none sm:w-[260px]">
                        <Input
                            type="search"
                            aria-label="Tìm theo tiêu đề bài viết"
                            placeholder="Tìm theo tiêu đề bài viết…"
                            value={searchInput}
                            maxLength={100}
                            startIcon={
                                <Search
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            }
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                        />
                    </div>
                    <Link to="/forum/new" className={buttonVariants()}>
                        <Pencil
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        Viết bài
                    </Link>
                </header>

                <div
                    role="group"
                    aria-label="Lọc theo chủ đề"
                    className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
                >
                    <Chip
                        selected={topics.length === 0}
                        onClick={() => setTopics([])}
                        className="h-7 px-3 text-label"
                    >
                        Tất cả
                    </Chip>
                    {chipTopics.map((topic) => (
                        <Chip
                            key={topic}
                            selected={topics.includes(topic)}
                            onClick={() => toggleTopic(topic)}
                            className="h-7 px-3 text-label"
                        >
                            #{topic}
                        </Chip>
                    ))}
                </div>

                {q && (
                    <p
                        aria-live="polite"
                        className="flex items-center gap-2 text-label text-muted"
                    >
                        Kết quả cho “<span className="text-strong">{q}</span>”
                        <button
                            type="button"
                            aria-label="Xoá từ khoá tìm kiếm"
                            onClick={() =>
                                updateParams((params) => params.delete('q'))
                            }
                            className="grid size-6 place-items-center rounded-full text-faint hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                        >
                            <X size={14} strokeWidth={1.6} aria-hidden="true" />
                        </button>
                    </p>
                )}

                <Tabs
                    label="Sắp xếp bài viết"
                    value={tab}
                    onValueChange={setTab}
                    items={TAB_DEFINITIONS.map((definition) => ({
                        ...definition,
                        content: list,
                    }))}
                />
            </div>
        </PageWithAside>
    );
}
