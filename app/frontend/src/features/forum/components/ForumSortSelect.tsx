import type { ForumPostSort } from '@/features/forum/forum.type';
import { FORUM_SORT_OPTIONS } from '@/features/forum/forum.utils';
import { cn } from '@/lib/utils';

interface ForumSortSelectProps {
    value: ForumPostSort;
    onChange: (value: ForumPostSort) => void;
}

/** Chọn cách sắp xếp bài, dạng nhóm nút */
export function ForumSortSelect({ value, onChange }: ForumSortSelectProps) {
    return (
        <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-heading">
                Sắp xếp
            </legend>
            <div className="flex flex-col gap-1">
                {FORUM_SORT_OPTIONS.map((option) => (
                    <label
                        className={cn(
                            'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-focus',
                            value === option.value
                                ? 'bg-brand-subtle font-semibold text-brand'
                                : 'text-foreground-secondary hover:bg-surface-subtle'
                        )}
                        key={option.value}
                    >
                        <input
                            checked={value === option.value}
                            className="sr-only"
                            name="forum-sort"
                            onChange={() => onChange(option.value)}
                            type="radio"
                            value={option.value}
                        />
                        {option.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
