import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

interface ForumTopicTagsProps {
    topics: string[] | undefined;
    /** Bấm chủ đề để lọc danh sách */
    isLinkable?: boolean;
}

const tagClass =
    'inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-caption text-muted';

/** Các chủ đề của bài dạng chip `#chu-de`. */
export function ForumTopicTags({
    topics,
    isLinkable = false,
}: ForumTopicTagsProps) {
    if (!topics || topics.length === 0) return null;

    return (
        <ul aria-label="Chủ đề" className="flex flex-wrap gap-1.5">
            {topics.map((topic) => (
                <li key={topic}>
                    {isLinkable ? (
                        <Link
                            className={cn(
                                tagClass,
                                'transition-colors hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                            )}
                            to={`/forum?topic=${encodeURIComponent(topic)}`}
                        >
                            #{topic}
                        </Link>
                    ) : (
                        <span className={tagClass}>#{topic}</span>
                    )}
                </li>
            ))}
        </ul>
    );
}
