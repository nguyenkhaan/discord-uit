import {
    useEffect,
    useId,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
} from 'react';

import { Button } from '@/components/common/Button';
import { UserAvatar } from '@/components/common/UserAvatar';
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
    /** Tên người đang viết; có thì hiện avatar đầu hàng như ô bình luận chính (U07). */
    avatarName?: string;
    /** Ảnh đại diện người đang viết (ẩn khi chọn bình luận ẩn danh). */
    avatarUrl?: string | null;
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
    avatarName,
    avatarUrl,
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
        <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
            <div className="flex flex-wrap items-start gap-3">
                {avatarName && (
                    <UserAvatar
                        name={avatarName}
                        src={
                            mustBeAnonymous || anonymous ? undefined : avatarUrl
                        }
                        anonymous={mustBeAnonymous || anonymous}
                        size={36}
                    />
                )}
                <label className="sr-only" htmlFor={inputId}>
                    {label}
                </label>
                <textarea
                    className="block max-h-60 min-h-9 min-w-0 flex-1 basis-[200px] resize-none rounded-lg border border-control bg-surface px-2.5 py-[7px] text-label text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isPending}
                    id={inputId}
                    onChange={(event) => setContent(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    ref={textareaRef}
                    rows={1}
                    value={content}
                />
                <div className="flex min-h-9 items-center gap-3">
                    {showAnonymousOption && (
                        <label
                            className="inline-flex cursor-pointer items-center gap-1.5 text-caption text-default has-disabled:cursor-not-allowed"
                            htmlFor={anonymousId}
                            title={
                                mustBeAnonymous
                                    ? 'Bạn đã ẩn danh trong bài này nên các bình luận tiếp theo cũng ẩn danh'
                                    : undefined
                            }
                        >
                            <input
                                checked={mustBeAnonymous || anonymous}
                                className="size-4 rounded accent-accent"
                                disabled={mustBeAnonymous || isPending}
                                id={anonymousId}
                                onChange={(event) =>
                                    setAnonymous(event.target.checked)
                                }
                                type="checkbox"
                            />
                            Ẩn danh
                        </label>
                    )}
                    {onCancel && (
                        <Button
                            disabled={isPending}
                            onClick={onCancel}
                            variant="ghost"
                        >
                            Huỷ
                        </Button>
                    )}
                    <Button disabled={!canSubmit} type="submit">
                        {isPending ? 'Đang gửi…' : submitLabel}
                    </Button>
                </div>
            </div>
            {(mustBeAnonymous && showAnonymousOption) ||
            length >= COUNTER_VISIBLE_FROM ? (
                <p className="flex gap-3 text-caption text-faint">
                    {mustBeAnonymous && showAnonymousOption && (
                        <span>Ẩn danh bắt buộc trong bài này.</span>
                    )}
                    {length >= COUNTER_VISIBLE_FROM && (
                        <span
                            className={
                                isTooLong ? 'font-semibold text-neg' : undefined
                            }
                        >
                            {length}/{MAX_FORUM_COMMENT_LENGTH}
                        </span>
                    )}
                </p>
            ) : null}
            {errorMessage && (
                <p className="text-caption text-neg" role="alert">
                    {errorMessage}
                </p>
            )}
        </form>
    );
}
