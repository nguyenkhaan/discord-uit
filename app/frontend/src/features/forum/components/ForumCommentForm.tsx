import { SendHorizontal, VenetianMask } from 'lucide-react';
import {
    useEffect,
    useId,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
} from 'react';

import { Button } from '@/components/common/Button';
import { MAX_FORUM_COMMENT_LENGTH } from '@/features/forum/forum.utils';

const MAX_TEXTAREA_HEIGHT_PX = 240;
const COUNTER_VISIBLE_FROM = MAX_FORUM_COMMENT_LENGTH - 500;

interface ForumCommentFormProps {
    label: string;
    placeholder: string;
    submitLabel: string;
    initialValue?: string;
    /** Hiện lựa chọn ẩn danh (không có khi sửa) */
    showAnonymousOption: boolean;
    /** Đã ẩn danh trong bài nên bắt buộc ẩn danh */
    mustBeAnonymous?: boolean;
    autoFocus?: boolean;
    isPending: boolean;
    errorMessage?: string;
    /** Trả true khi lưu thành công để xoá ô nhập */
    onSubmit: (content: string, anonymous: boolean) => Promise<boolean>;
    onCancel?: () => void;
}

/** Ô nhập bình luận / trả lời / sửa bình luận */
export function ForumCommentForm({
    label,
    placeholder,
    submitLabel,
    initialValue = '',
    showAnonymousOption,
    mustBeAnonymous = false,
    autoFocus = false,
    isPending,
    errorMessage,
    onSubmit,
    onCancel,
}: ForumCommentFormProps) {
    const inputId = useId();
    const anonymousId = useId();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [content, setContent] = useState(initialValue);
    const [anonymous, setAnonymous] = useState(false);
    const length = content.trim().length;
    const isTooLong = length > MAX_FORUM_COMMENT_LENGTH;
    const canSubmit = length > 0 && !isTooLong && !isPending;

    useEffect(() => {
        if (autoFocus) textareaRef.current?.focus();
    }, [autoFocus]);

    // Tự tăng chiều cao ô nhập
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`;
    }, [content]);

    async function submit() {
        if (!canSubmit) return;
        const saved = await onSubmit(
            content.trim(),
            mustBeAnonymous || anonymous
        );
        if (saved) setContent('');
    }

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        void submit();
    }

    // Ctrl/Cmd + Enter để gửi, Esc để huỷ
    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void submit();
        } else if (event.key === 'Escape' && onCancel) {
            event.preventDefault();
            onCancel();
        }
    }

    return (
        <form className="space-y-2" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor={inputId}>
                {label}
            </label>
            <textarea
                className="block max-h-60 min-h-20 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-body text-foreground outline-none placeholder:text-placeholder focus:border-brand focus:ring-3 focus:ring-focus/20 disabled:cursor-not-allowed"
                disabled={isPending}
                id={inputId}
                onChange={(event) => setContent(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                ref={textareaRef}
                rows={2}
                value={content}
            />
            <div className="flex flex-wrap items-center gap-2">
                {showAnonymousOption && (
                    <label
                        className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground-secondary has-disabled:cursor-not-allowed"
                        htmlFor={anonymousId}
                        title={
                            mustBeAnonymous
                                ? 'Bạn đã ẩn danh trong bài này nên các bình luận tiếp theo cũng ẩn danh'
                                : undefined
                        }
                    >
                        <input
                            checked={mustBeAnonymous || anonymous}
                            className="size-4 accent-brand"
                            disabled={mustBeAnonymous || isPending}
                            id={anonymousId}
                            onChange={(event) =>
                                setAnonymous(event.target.checked)
                            }
                            type="checkbox"
                        />
                        <VenetianMask aria-hidden="true" className="size-4" />
                        Ẩn danh
                        {mustBeAnonymous && (
                            <span className="text-caption text-muted">
                                (bắt buộc trong bài này)
                            </span>
                        )}
                    </label>
                )}
                {length >= COUNTER_VISIBLE_FROM && (
                    <span
                        className={
                            isTooLong
                                ? 'text-caption font-semibold text-feedback-danger'
                                : 'text-caption text-muted'
                        }
                    >
                        {length}/{MAX_FORUM_COMMENT_LENGTH}
                    </span>
                )}
                <div className="ml-auto flex gap-2">
                    {onCancel && (
                        <Button
                            className="min-h-9"
                            disabled={isPending}
                            onClick={onCancel}
                            size="compact"
                            variant="ghost"
                        >
                            Huỷ
                        </Button>
                    )}
                    <Button
                        className="min-h-9"
                        disabled={!canSubmit}
                        size="compact"
                        type="submit"
                    >
                        <SendHorizontal aria-hidden="true" className="size-4" />
                        {isPending ? 'Đang gửi...' : submitLabel}
                    </Button>
                </div>
            </div>
            {errorMessage && (
                <p className="text-caption text-feedback-danger" role="alert">
                    {errorMessage}
                </p>
            )}
        </form>
    );
}
