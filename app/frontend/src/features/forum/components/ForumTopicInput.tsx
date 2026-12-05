import { X } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';

import {
    MAX_FORUM_TOPIC_LENGTH,
    MAX_FORUM_TOPICS,
    normalizeForumTopic,
} from '@/features/forum/forum.utils';

interface ForumTopicInputProps {
    label: string;
    hint?: string;
    topics: string[];
    onChange: (topics: string[]) => void;
    disabled?: boolean;
}

/** Nhập chủ đề tự do: Enter hoặc dấu phẩy để thêm, Backspace để xoá chủ đề cuối */
export function ForumTopicInput({
    label,
    hint,
    topics,
    onChange,
    disabled,
}: ForumTopicInputProps) {
    const inputId = useId();
    const hintId = useId();
    const [draft, setDraft] = useState('');
    const [error, setError] = useState<string>();
    const isFull = topics.length >= MAX_FORUM_TOPICS;

    function addTopic() {
        if (!draft.trim()) return;
        const topic = normalizeForumTopic(draft);
        if (!topic) {
            setError(
                `Chủ đề tối đa ${MAX_FORUM_TOPIC_LENGTH} ký tự, chỉ gồm chữ, số, khoảng trắng và - _ . + #`
            );
            return;
        }
        if (isFull) {
            setError(`Tối đa ${MAX_FORUM_TOPICS} chủ đề.`);
            return;
        }
        setError(undefined);
        setDraft('');
        if (!topics.includes(topic)) onChange([...topics, topic]);
    }

    function removeTopic(topic: string) {
        setError(undefined);
        onChange(topics.filter((item) => item !== topic));
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            addTopic();
        } else if (event.key === 'Backspace' && !draft && topics.length > 0) {
            removeTopic(topics[topics.length - 1]);
        }
    }

    return (
        <div className="flex flex-col gap-2.5">
            <label
                className="text-section font-semibold text-strong"
                htmlFor={inputId}
            >
                {label}{' '}
                <span className="text-caption font-normal text-faint">
                    · {topics.length}/{MAX_FORUM_TOPICS}
                </span>
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
                {topics.map((topic) => (
                    <span
                        className="inline-flex h-6 items-center gap-1 rounded-full border border-accent bg-accent pr-1 pl-2.5 text-caption text-on-accent"
                        key={topic}
                    >
                        #{topic}
                        <button
                            aria-label={`Bỏ chủ đề ${topic}`}
                            className="grid size-4 cursor-pointer place-items-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed"
                            disabled={disabled}
                            onClick={() => removeTopic(topic)}
                            type="button"
                        >
                            <X aria-hidden="true" size={12} strokeWidth={1.6} />
                        </button>
                    </span>
                ))}
                <input
                    aria-describedby={hintId}
                    className="h-9 w-full rounded-lg border border-control bg-surface px-2.5 text-label text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={disabled || isFull}
                    id={inputId}
                    onBlur={addTopic}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={isFull ? 'Đã đủ chủ đề' : 'Thêm chủ đề…'}
                    value={draft}
                />
            </div>
            <p
                className={
                    error ? 'text-caption text-neg' : 'text-caption text-faint'
                }
                id={hintId}
                role={error ? 'alert' : undefined}
            >
                {error ?? hint}
            </p>
        </div>
    );
}
