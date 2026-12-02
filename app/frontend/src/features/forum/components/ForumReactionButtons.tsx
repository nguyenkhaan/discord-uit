import { ThumbsDown, ThumbsUp } from 'lucide-react';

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

const OPTIONS: {
    value: ForumReactionType;
    label: string;
    Icon: typeof ThumbsUp;
}[] = [
    { value: 'LIKE', label: 'Thích', Icon: ThumbsUp },
    { value: 'DISLIKE', label: 'Không thích', Icon: ThumbsDown },
];

/** Nút like/dislike có số đếm; bấm lại nút đang chọn để bỏ */
export function ForumReactionButtons({
    summary,
    onChange,
    disabled = false,
    size = 'md',
}: ForumReactionButtonsProps) {
    const mine = summary?.myReaction;

    return (
        <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Đánh giá"
        >
            {OPTIONS.map(({ value, label, Icon }) => {
                const active = mine === value;
                const count =
                    value === 'LIKE'
                        ? (summary?.likeCount ?? 0)
                        : (summary?.dislikeCount ?? 0);
                return (
                    <button
                        aria-label={`${label} (${count})`}
                        aria-pressed={active}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                            size === 'sm'
                                ? 'min-h-8 px-2 text-caption'
                                : 'min-h-9 px-3 text-sm',
                            active
                                ? value === 'LIKE'
                                    ? 'border-brand bg-brand-subtle text-brand'
                                    : 'border-feedback-danger bg-danger-subtle text-feedback-danger'
                                : 'border-line-subtle text-muted hover:bg-surface-subtle hover:text-heading'
                        )}
                        disabled={disabled}
                        key={value}
                        onClick={() => onChange(active ? null : value)}
                        type="button"
                    >
                        <Icon
                            aria-hidden="true"
                            className={size === 'sm' ? 'size-3.5' : 'size-4'}
                        />
                        <span>{count}</span>
                    </button>
                );
            })}
        </div>
    );
}
