import type { ChatReactionView } from '@/features/chat/chat.type';
import { getReactionLabel } from '@/features/chat/chat.reactions';
import { cn } from '@/lib/utils';

interface ChatReactionBarProps {
    reactions: ChatReactionView[];
    disabled?: boolean;
    /** iconId null là bỏ reaction */
    onToggle: (iconId: string | null) => void;
}

/** Các chip reaction dưới bong bóng, bấm để thả hoặc bỏ */
export function ChatReactionBar({
    reactions,
    disabled,
    onToggle,
}: ChatReactionBarProps) {
    if (reactions.length === 0) return null;

    return (
        <ul aria-label="Cảm xúc" className="mt-1.5 flex flex-wrap gap-1.5">
            {reactions.map((reaction) => (
                <li key={reaction.iconId}>
                    <button
                        aria-label={`${getReactionLabel(reaction)}${
                            reaction.reactedByMe ? ', có bạn. Bấm để bỏ' : ''
                        }`}
                        aria-pressed={reaction.reactedByMe}
                        className={cn(
                            'inline-flex h-6 cursor-pointer items-center gap-1 rounded-xl border px-2 text-caption transition-colors focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed',
                            reaction.reactedByMe
                                ? 'border-transparent bg-accent-soft text-accent-ink'
                                : 'border-line text-muted hover:bg-hovered'
                        )}
                        disabled={disabled}
                        onClick={() =>
                            onToggle(
                                reaction.reactedByMe ? null : reaction.iconId
                            )
                        }
                        title={getReactionLabel(reaction)}
                        type="button"
                    >
                        <span aria-hidden="true" className="text-sm">
                            {reaction.iconImage}
                        </span>
                        <span aria-hidden="true" className="tabular-nums">
                            {reaction.count}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    );
}
