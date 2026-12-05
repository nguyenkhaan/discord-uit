import { ArrowDown, ArrowUp } from 'lucide-react';

import { forumActionVariants } from '@/features/forum/components/forumActionVariants';
import type {
    ForumReactionSummary,
    ForumReactionType,
} from '@/features/forum/forum.type';
import { cn } from '@/lib/utils';

interface ForumReactionButtonsProps {
    summary?: ForumReactionSummary;
    /** null là bỏ reaction */
    onChange: (next: ForumReactionType | null) => void;
    disabled?: boolean;
    size?: 'sm' | 'md';
}

const voteButtonClass =
    'grid place-items-center rounded-full p-0.5 transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed';

/**
 * Pill bình chọn (`.act.vote`): mũi tên lên = thích, xuống = không thích, số ở
 * giữa là điểm (thích − không thích). Bấm lại nút đang chọn để bỏ.
 */
export function ForumReactionButtons({
    summary,
    onChange,
    disabled = false,
    size = 'md',
}: ForumReactionButtonsProps) {
    const mine = summary?.myReaction;
    const likes = summary?.likeCount ?? 0;
    const dislikes = summary?.dislikeCount ?? 0;
    const iconSize = size === 'sm' ? 13 : 14;

    return (
        <div
            role="group"
            aria-label="Đánh giá"
            className={forumActionVariants({
                size,
                tone:
                    mine === 'LIKE'
                        ? 'up'
                        : mine === 'DISLIKE'
                          ? 'down'
                          : 'default',
                className: 'gap-1 px-2',
            })}
        >
            <button
                type="button"
                aria-label={`Thích (${likes})`}
                aria-pressed={mine === 'LIKE'}
                disabled={disabled}
                onClick={() => onChange(mine === 'LIKE' ? null : 'LIKE')}
                className={voteButtonClass}
            >
                <ArrowUp size={iconSize} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <b
                className={cn(
                    'min-w-4 text-center font-semibold tabular-nums',
                    mine ? 'text-current' : 'text-strong'
                )}
            >
                {likes - dislikes}
            </b>
            <button
                type="button"
                aria-label={`Không thích (${dislikes})`}
                aria-pressed={mine === 'DISLIKE'}
                disabled={disabled}
                onClick={() => onChange(mine === 'DISLIKE' ? null : 'DISLIKE')}
                className={voteButtonClass}
            >
                <ArrowDown
                    size={iconSize}
                    strokeWidth={1.6}
                    aria-hidden="true"
                />
            </button>
        </div>
    );
}
