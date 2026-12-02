import { Hash, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { ForumSortSelect } from '@/features/forum/components/ForumSortSelect';
import { ForumTopicInput } from '@/features/forum/components/ForumTopicInput';
import { usePopularForumTopics } from '@/features/forum/forum.hooks';
import type { ForumPostFilter } from '@/features/forum/forum.type';
import { MAX_FORUM_TOPICS } from '@/features/forum/forum.utils';
import { cn } from '@/lib/utils';

const SEARCH_DELAY_MS = 300;

interface ForumFilterPanelProps {
    filter: ForumPostFilter;
    onChange: (next: Partial<ForumPostFilter>) => void;
}

/** Cột lọc bên phải: tìm kiếm, sắp xếp, chủ đề và chủ đề phổ biến */
export function ForumFilterPanel({ filter, onChange }: ForumFilterPanelProps) {
    const popularQuery = usePopularForumTopics();
    const [keyword, setKeyword] = useState(filter.q);
    const [syncedQ, setSyncedQ] = useState(filter.q);

    // Từ khoá đổi từ nơi khác (ô tìm kiếm trên Header) thì cập nhật ô nhập
    if (syncedQ !== filter.q) {
        setSyncedQ(filter.q);
        setKeyword(filter.q);
    }

    // Gõ xong mới tìm, tránh gọi API mỗi phím
    useEffect(() => {
        const next = keyword.trim();
        if (next === filter.q) return;
        const timer = setTimeout(() => onChange({ q: next }), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [keyword, filter.q, onChange]);

    const isFiltering =
        filter.q !== '' || filter.topics.length > 0 || filter.sort !== 'NEWEST';

    function toggleTopic(topic: string) {
        if (filter.topics.includes(topic)) {
            onChange({
                topics: filter.topics.filter((item) => item !== topic),
            });
        } else if (filter.topics.length < MAX_FORUM_TOPICS) {
            onChange({ topics: [...filter.topics, topic] });
        }
    }

    return (
        <div className="space-y-5 rounded-xl border border-line-subtle bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-heading">Tìm kiếm và lọc</h2>
                {isFiltering && (
                    <Button
                        className="min-h-9 px-2"
                        onClick={() => {
                            setKeyword('');
                            onChange({ q: '', topics: [], sort: 'NEWEST' });
                        }}
                        size="compact"
                        variant="ghost"
                    >
                        Xoá bộ lọc
                    </Button>
                )}
            </div>

            <div>
                <label
                    className="mb-1.5 block text-sm font-semibold text-heading"
                    htmlFor="forum-search"
                >
                    Tiêu đề bài viết
                </label>
                <Input
                    endAdornment={
                        keyword ? (
                            <button
                                aria-label="Xoá từ khoá"
                                className="grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:text-brand"
                                onClick={() => setKeyword('')}
                                type="button"
                            >
                                <X aria-hidden="true" className="size-4" />
                            </button>
                        ) : undefined
                    }
                    id="forum-search"
                    maxLength={100}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="Nhập từ khoá..."
                    size="compact"
                    startIcon={<Search className="size-4" />}
                    type="search"
                    value={keyword}
                />
            </div>

            <ForumSortSelect
                onChange={(sort) => onChange({ sort })}
                value={filter.sort}
            />

            <ForumTopicInput
                hint="Hiện bài có ít nhất một chủ đề đã chọn"
                label="Chủ đề"
                onChange={(topics) => onChange({ topics })}
                topics={filter.topics}
            />

            <section aria-labelledby="forum-popular-topics">
                <h3
                    className="mb-2 text-sm font-semibold text-heading"
                    id="forum-popular-topics"
                >
                    Chủ đề phổ biến
                </h3>
                {popularQuery.isPending ? (
                    <div
                        aria-busy="true"
                        className="h-20 animate-pulse rounded-lg bg-surface-subtle"
                    />
                ) : (popularQuery.data ?? []).length === 0 ? (
                    <p className="text-body-sm text-muted">
                        Chưa có chủ đề nào.
                    </p>
                ) : (
                    <ul className="space-y-0.5">
                        {(popularQuery.data ?? []).map((item) => {
                            const topic = item.topic ?? '';
                            const isSelected = filter.topics.includes(topic);
                            return (
                                <li key={topic}>
                                    <button
                                        aria-pressed={isSelected}
                                        className={cn(
                                            'flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                                            isSelected
                                                ? 'bg-brand-subtle font-semibold text-brand'
                                                : 'text-foreground-secondary hover:bg-surface-subtle'
                                        )}
                                        onClick={() => toggleTopic(topic)}
                                        type="button"
                                    >
                                        <Hash
                                            aria-hidden="true"
                                            className="size-3.5 shrink-0 text-brand"
                                        />
                                        <span className="min-w-0 flex-1 truncate">
                                            {topic}
                                        </span>
                                        <span className="shrink-0 text-caption text-muted">
                                            {item.postCount} bài
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </div>
    );
}
