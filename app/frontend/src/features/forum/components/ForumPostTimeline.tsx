import { ArrowDownToLine, ArrowUpToLine } from 'lucide-react';
import {
    useEffect,
    useState,
    type KeyboardEvent,
    type MouseEvent,
} from 'react';

import { Button } from '@/components/common/Button';
import {
    formatForumTime,
    forumCommentElementId,
} from '@/features/forum/forum.utils';

interface TimelineComment {
    id: string;
    createdAt?: string;
}

interface ForumPostTimelineProps {
    postCreatedAt: string | undefined;
    /** Bình luận còn hiện, cũ đến mới */
    comments: TimelineComment[];
}

/** Vị trí đang đọc, tính bằng bình luận cuối cùng đã cuộn qua 1/3 màn hình */
function readPosition(total: number): number {
    // Đã cuộn hết trang (hoặc trang ngắn không cuộn được) thì coi như đọc hết
    const scrolledToBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
    if (scrolledToBottom) return total;
    const threshold = window.innerHeight * 0.6;
    let position = 0;
    document
        .querySelectorAll<HTMLElement>('[data-timeline-index]')
        .forEach((element) => {
            const index = Number(element.dataset.timelineIndex);
            if (
                element.getBoundingClientRect().top < threshold &&
                index + 1 > position
            ) {
                position = index + 1;
            }
        });
    return position;
}

function scrollBehavior(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
}

/** Timeline như diễn đàn UIT: đang đọc tới bình luận nào, nhảy nhanh tới đầu bài hoặc bình luận mới nhất */
export function ForumPostTimeline({
    postCreatedAt,
    comments,
}: ForumPostTimelineProps) {
    const total = comments.length;
    const [position, setPosition] = useState(0);

    useEffect(() => {
        let frame = 0;
        function update() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() =>
                setPosition(readPosition(total))
            );
        }
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [total]);

    // Nhảy tới bình luận và làm nổi bật nó; trang ngắn không cuộn được vẫn thấy vị trí
    function goTo(index: number) {
        const next = Math.max(0, Math.min(index, total));
        setPosition(next);
        if (next === 0) {
            window.scrollTo({ top: 0, behavior: scrollBehavior() });
            return;
        }
        const target = comments[next - 1];
        const element = document.getElementById(
            forumCommentElementId(target?.id)
        );
        element?.scrollIntoView({
            behavior: scrollBehavior(),
            block: 'center',
        });
        element?.focus({ preventScroll: true });
    }

    // Bấm vào thanh để nhảy tới vị trí tương ứng
    function handleTrackClick(event: MouseEvent<HTMLDivElement>) {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = (event.clientY - rect.top) / rect.height;
        goTo(Math.round(ratio * total));
    }

    function handleTrackKey(event: KeyboardEvent<HTMLDivElement>) {
        const actions: Record<string, number> = {
            ArrowDown: position + 1,
            ArrowUp: position - 1,
            Home: 0,
            End: total,
        };
        if (!(event.key in actions)) return;
        event.preventDefault();
        goTo(actions[event.key]);
    }

    const latest = total > 0 ? comments[total - 1].createdAt : postCreatedAt;
    const fill = total === 0 ? 0 : (position / total) * 100;

    return (
        <nav
            aria-label="Dòng thời gian bài viết"
            className="rounded-xl border border-line-subtle bg-surface p-4"
        >
            <Button
                className="min-h-9 w-full justify-start px-2"
                onClick={() => goTo(0)}
                size="compact"
                variant="ghost"
            >
                <ArrowUpToLine aria-hidden="true" className="size-4" />
                <span className="flex flex-col items-start leading-tight">
                    <span>Đầu bài</span>
                    <span className="text-caption font-normal text-muted">
                        {formatForumTime(postCreatedAt)}
                    </span>
                </span>
            </Button>

            <div className="my-3 flex items-stretch gap-3 pl-3">
                <div
                    aria-label="Vị trí bình luận"
                    aria-valuemax={total}
                    aria-valuemin={0}
                    aria-valuenow={position}
                    aria-valuetext={
                        total === 0
                            ? 'Chưa có bình luận'
                            : `Bình luận ${position} trên ${total}`
                    }
                    className="relative h-48 w-1.5 cursor-pointer rounded-full bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    onClick={handleTrackClick}
                    onKeyDown={handleTrackKey}
                    role="slider"
                    tabIndex={total === 0 ? -1 : 0}
                >
                    <div
                        className="absolute inset-x-0 top-0 rounded-full bg-brand transition-[height]"
                        style={{ height: `${fill}%` }}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-brand shadow"
                        style={{ top: `${fill}%` }}
                    />
                </div>
                <p className="self-center text-sm">
                    {total === 0 ? (
                        <span className="text-muted">Chưa có bình luận</span>
                    ) : (
                        <>
                            <span className="font-bold text-heading">
                                {position} / {total}
                            </span>
                            <span className="block text-caption text-muted">
                                bình luận
                            </span>
                        </>
                    )}
                </p>
            </div>

            <Button
                className="min-h-9 w-full justify-start px-2"
                disabled={total === 0}
                onClick={() => goTo(total)}
                size="compact"
                variant="ghost"
            >
                <ArrowDownToLine aria-hidden="true" className="size-4" />
                <span className="flex flex-col items-start leading-tight">
                    <span>Mới nhất</span>
                    <span className="text-caption font-normal text-muted">
                        {formatForumTime(latest)}
                    </span>
                </span>
            </Button>
        </nav>
    );
}
