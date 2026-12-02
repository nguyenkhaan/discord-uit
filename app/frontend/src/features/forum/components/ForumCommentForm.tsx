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
import { UserAvatar } from '@/components/common/UserAvatar';
import { MAX_FORUM_COMMENT_LENGTH } from '@/features/forum/forum.utils';
import { cn } from '@/lib/utils';

const MAX_TEXTAREA_HEIGHT_PX = 240;
const COUNTER_VISIBLE_FROM = MAX_FORUM_COMMENT_LENGTH - 500;

interface ForumCommentFormProps {
    /** Nhãn cho trình đọc màn hình */
    label: string;
    /** Động từ trong placeholder: "Bình luận dưới tên …", "Trả lời dưới tên …" */
    actionLabel: string;
    /** Nhãn nút gửi (hiện khi rê chuột) */
    submitLabel: string;
    /** Tên thật của người đang viết */
    authorName: string;
    /** Biệt danh trong bài khi ẩn danh, chưa có thì là "Ẩn danh" */
    anonymousName?: string;
    /** Ghi đè placeholder, dùng khi sửa bình luận */
    placeholder?: string;
    initialValue?: string;
    /** Hiện nút đổi ẩn danh (không có khi sửa) */
    showAnonymousOption: boolean;
    /** Đã ẩn danh trong bài nên bắt buộc ẩn danh */
    mustBeAnonymous?: boolean;
    showAvatar?: boolean;
    autoFocus?: boolean;
    isPending: boolean;
    errorMessage?: string;
    /** Trả true khi lưu thành công để xoá ô nhập */
    onSubmit: (content: string, anonymous: boolean) => Promise<boolean>;
    onCancel?: () => void;
}

/** Ô nhập bình luận / trả lời / sửa, kiểu Facebook: avatar, ô bo tròn, nút ẩn danh và nút gửi bên trong */
export function ForumCommentForm({
    label,
    actionLabel,
    submitLabel,
    authorName,
    anonymousName = 'Ẩn danh',
    placeholder,
    initialValue = '',
    showAnonymousOption,
    mustBeAnonymous = false,
    showAvatar = true,
    autoFocus = false,
    isPending,
    errorMessage,
    onSubmit,
    onCancel,
}: ForumCommentFormProps) {
    const inputId = useId();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [content, setContent] = useState(initialValue);
    const [anonymous, setAnonymous] = useState(false);
    const isAnonymous = showAnonymousOption && (mustBeAnonymous || anonymous);
    const displayName = isAnonymous ? anonymousName : authorName;
    const length = content.trim().length;
    const isTooLong = length > MAX_FORUM_COMMENT_LENGTH;
    const canSubmit = length > 0 && !isTooLong && !isPending;
    const shortcutHint = onCancel
        ? 'Ctrl + Enter để gửi, Esc để huỷ'
        : 'Ctrl + Enter để gửi';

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
        const saved = await onSubmit(content.trim(), isAnonymous);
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
        <form className="flex items-start gap-2" onSubmit={handleSubmit}>
            {showAvatar &&
                (isAnonymous ? (
                    <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-heading text-on-brand"
                    >
                        <VenetianMask className="size-4" />
                    </span>
                ) : (
                    <UserAvatar name={authorName} size="sm" />
                ))}

            <div className="min-w-0 flex-1">
                <div
                    className={cn(
                        'rounded-2xl border border-transparent bg-surface-subtle px-3 pb-1 pt-2 transition-colors',
                        'focus-within:border-brand/40 focus-within:bg-surface',
                        isTooLong && 'border-feedback-danger'
                    )}
                >
                    <label className="sr-only" htmlFor={inputId}>
                        {label}
                    </label>
                    <textarea
                        className="block max-h-60 w-full resize-none bg-transparent text-body text-foreground outline-none placeholder:text-placeholder disabled:cursor-not-allowed"
                        disabled={isPending}
                        id={inputId}
                        onChange={(event) => setContent(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                            placeholder ??
                            `${actionLabel} dưới tên ${displayName}`
                        }
                        ref={textareaRef}
                        rows={1}
                        title={shortcutHint}
                        value={content}
                    />
                    <div className="mt-1 flex items-center gap-1">
                        {showAnonymousOption && (
                            <button
                                aria-label="Bình luận ẩn danh"
                                aria-pressed={isAnonymous}
                                className={cn(
                                    'grid size-8 place-items-center rounded-full transition-colors disabled:cursor-not-allowed',
                                    isAnonymous
                                        ? 'bg-heading text-on-brand'
                                        : 'text-muted hover:bg-surface hover:text-heading'
                                )}
                                disabled={mustBeAnonymous || isPending}
                                onClick={() => setAnonymous((value) => !value)}
                                title={
                                    mustBeAnonymous
                                        ? 'Bạn đã ẩn danh trong bài này nên các bình luận tiếp theo cũng ẩn danh'
                                        : isAnonymous
                                          ? 'Đang ẩn danh, bấm để dùng tên thật'
                                          : 'Bấm để bình luận ẩn danh'
                                }
                                type="button"
                            >
                                <VenetianMask
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </button>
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
                        <div className="ml-auto flex items-center gap-1">
                            {onCancel && (
                                <Button
                                    className="min-h-8 px-2 text-caption"
                                    disabled={isPending}
                                    onClick={onCancel}
                                    size="compact"
                                    variant="ghost"
                                >
                                    Huỷ
                                </Button>
                            )}
                            <button
                                aria-label={submitLabel}
                                className="grid size-8 place-items-center rounded-full text-brand transition-colors hover:bg-brand-subtle disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent"
                                disabled={!canSubmit}
                                title={`${submitLabel} (Ctrl + Enter)`}
                                type="submit"
                            >
                                <SendHorizontal
                                    aria-hidden="true"
                                    className={cn(
                                        'size-4',
                                        isPending && 'animate-pulse'
                                    )}
                                />
                            </button>
                        </div>
                    </div>
                </div>
                {errorMessage && (
                    <p
                        className="mt-1 px-3 text-caption text-feedback-danger"
                        role="alert"
                    >
                        {errorMessage}
                    </p>
                )}
            </div>
        </form>
    );
}
