import { Check, ImagePlus, Paperclip, SendHorizontal } from 'lucide-react';
import {
    useEffect,
    useId,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
    type KeyboardEvent,
} from 'react';

import { Button } from '@/components/common/Button';
import { ChatAttachmentPreview } from '@/features/chat/components/ChatAttachmentPreview';
import { ChatEditBar } from '@/features/chat/components/ChatEditBar';
import { ChatEmojiPicker } from '@/features/chat/components/ChatEmojiPicker';
import { ChatReplyBar } from '@/features/chat/components/ChatReplyBar';
import { CHAT_ATTACHMENT_TYPES } from '@/features/chat/chat.attachments';
import { useChatAttachments } from '@/features/chat/chat.hooks';
import type {
    ChatAttachmentDraft,
    ChatMessageView,
    ChatReplyView,
} from '@/features/chat/chat.type';
import {
    isEditChanged,
    MAX_CHAT_MESSAGE_LENGTH,
} from '@/features/chat/chat.utils';
import { cn } from '@/lib/utils';

const MAX_TEXTAREA_HEIGHT_PX = 160;
const COUNTER_VISIBLE_FROM = MAX_CHAT_MESSAGE_LENGTH - 200;

interface ChatComposerProps {
    serverName?: string;
    compact?: boolean;
    disabledReason?: string;
    onSend: (content: string, attachments: ChatAttachmentDraft[]) => void;
    /** Tin đang được trả lời */
    replyTarget?: ChatReplyView | null;
    replySenderName?: string;
    onCancelReply?: () => void;
    /** Tin đang được sửa */
    editTarget?: ChatMessageView | null;
    isSavingEdit?: boolean;
    editError?: string;
    onSubmitEdit?: (content: string) => void;
    onCancelEdit?: () => void;
}

export function ChatComposer({
    serverName,
    compact = false,
    disabledReason,
    onSend,
    replyTarget,
    replySenderName,
    onCancelReply,
    editTarget,
    isSavingEdit = false,
    editError,
    onSubmitEdit,
    onCancelEdit,
}: ChatComposerProps) {
    const inputId = useId();
    const hintId = useId();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [content, setContent] = useState('');
    const {
        attachments,
        error: attachmentError,
        addFiles,
        removeAttachment,
        takeAttachments,
    } = useChatAttachments();

    const isEditing = Boolean(editTarget);
    const editingId = editTarget?.messageId;
    const [prevEditingId, setPrevEditingId] = useState(editingId);
    // Tin đang gõ dở trước khi bấm sửa, trả lại khi thoát sửa
    const [draftBeforeEdit, setDraftBeforeEdit] = useState('');
    if (prevEditingId !== editingId) {
        setPrevEditingId(editingId);
        if (editTarget) {
            if (!prevEditingId) setDraftBeforeEdit(content);
            setContent(editTarget.contentText);
        } else {
            setContent(draftBeforeEdit);
            setDraftBeforeEdit('');
        }
    }

    const isDisabled = Boolean(disabledReason);
    const length = content.trim().length;
    const isTooLong = length > MAX_CHAT_MESSAGE_LENGTH;
    const isChanged = editTarget
        ? isEditChanged(editTarget.contentText, content)
        : true;
    const canSend = isEditing
        ? !isDisabled && !isSavingEdit && length > 0 && !isTooLong && isChanged
        : !isDisabled && (length > 0 || attachments.length > 0) && !isTooLong;

    // Chọn trả lời thì đưa con trỏ vào ô nhập
    const replyTargetId = replyTarget?.messageId;
    useEffect(() => {
        if (replyTargetId) textareaRef.current?.focus();
    }, [replyTargetId]);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!editingId || !textarea) return;
        textarea.focus();
        const end = textarea.value.length;
        textarea.setSelectionRange(end, end);
    }, [editingId]);

    // Tự tăng chiều cao ô nhập
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`;
    }, [content]);

    function submit() {
        if (!canSend) return;
        if (isEditing) {
            onSubmitEdit?.(content);
            return;
        }
        onSend(content, takeAttachments());
        setContent('');
        textareaRef.current?.focus();
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        addFiles(Array.from(event.target.files ?? []));
        // Cho phép chọn lại cùng một file
        event.target.value = '';
    }

    // Chèn emoji tại vị trí con trỏ
    function insertEmoji(emoji: string) {
        const textarea = textareaRef.current;
        const start = textarea?.selectionStart ?? content.length;
        const end = textarea?.selectionEnd ?? content.length;
        setContent(content.slice(0, start) + emoji + content.slice(end));
        requestAnimationFrame(() => {
            if (!textarea) return;
            const cursor = start + emoji.length;
            textarea.focus();
            textarea.setSelectionRange(cursor, cursor);
        });
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submit();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Escape' && isEditing && onCancelEdit) {
            event.preventDefault();
            onCancelEdit();
            return;
        }
        if (event.key === 'Escape' && replyTarget && onCancelReply) {
            event.preventDefault();
            onCancelReply();
            return;
        }
        // Enter để gửi, bỏ qua khi bộ gõ tiếng Việt đang ghép dấu
        if (
            event.key === 'Enter' &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
        ) {
            event.preventDefault();
            submit();
        }
    }

    return (
        <form
            className={cn(
                'bg-surface pb-4 pt-2',
                compact ? 'px-2' : 'px-3 sm:px-6'
            )}
            onSubmit={handleSubmit}
        >
            <label className="sr-only" htmlFor={inputId}>
                {isEditing ? 'Sửa tin nhắn' : 'Nhập tin nhắn'}
            </label>
            {editTarget && onCancelEdit && (
                <ChatEditBar
                    errorMessage={editError}
                    onCancel={onCancelEdit}
                    originalText={editTarget.contentText}
                />
            )}
            {!isEditing && replyTarget && onCancelReply && (
                <ChatReplyBar
                    onCancel={onCancelReply}
                    senderName={replySenderName ?? 'Thành viên'}
                    target={replyTarget}
                />
            )}
            {/* Ảnh đang chọn được giữ lại, chỉ ẩn trong lúc sửa */}
            {!isEditing && (
                <ChatAttachmentPreview
                    attachments={attachments}
                    onRemove={removeAttachment}
                />
            )}
            {attachmentError && (
                <p
                    className="mb-2 text-caption text-feedback-danger"
                    role="alert"
                >
                    {attachmentError}
                </p>
            )}
            <input
                accept={CHAT_ATTACHMENT_TYPES.join(',')}
                className="hidden"
                multiple
                onChange={handleFileChange}
                ref={fileInputRef}
                type="file"
            />
            <div
                className={cn(
                    'flex items-end rounded-xl border border-line bg-surface shadow-e2 transition-colors focus-within:border-brand focus-within:ring-3 focus-within:ring-focus/20',
                    compact ? 'gap-1 px-1.5 py-1' : 'gap-2 px-3 py-2',
                    isDisabled && 'opacity-70'
                )}
            >
                <Button
                    aria-label="Đính kèm tệp chưa được hỗ trợ"
                    title="Chưa hỗ trợ đính kèm tệp"
                    disabled
                    size="icon"
                    variant="ghost"
                    className={cn(
                        'hidden size-9 min-h-9 shrink-0',
                        !compact && 'sm:inline-flex'
                    )}
                >
                    <Paperclip aria-hidden="true" className="size-5" />
                </Button>
                <Button
                    aria-label="Đính kèm ảnh"
                    className="size-9 min-h-9 shrink-0 rounded-lg"
                    disabled={isDisabled || isEditing}
                    onClick={() => fileInputRef.current?.click()}
                    size="icon"
                    variant="ghost"
                >
                    <ImagePlus aria-hidden="true" className="size-5" />
                </Button>
                <textarea
                    aria-describedby={hintId}
                    className="max-h-40 min-h-6 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-body text-foreground outline-none placeholder:text-placeholder disabled:cursor-not-allowed"
                    disabled={isDisabled || isSavingEdit}
                    id={inputId}
                    onChange={(event) => setContent(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                        disabledReason ??
                        `Nhắn tin tới ${serverName || 'server'}`
                    }
                    ref={textareaRef}
                    rows={1}
                    value={content}
                />
                <ChatEmojiPicker disabled={isDisabled} onSelect={insertEmoji} />
                <Button
                    aria-label={isEditing ? 'Lưu thay đổi' : 'Gửi tin nhắn'}
                    className="size-9 min-h-9 shrink-0 rounded-lg"
                    disabled={!canSend}
                    size="icon"
                    type="submit"
                >
                    {isEditing ? (
                        <Check aria-hidden="true" className="size-4" />
                    ) : (
                        <SendHorizontal aria-hidden="true" className="size-4" />
                    )}
                </Button>
            </div>
            <div
                className="mt-1 flex justify-between gap-3 text-caption text-muted"
                id={hintId}
            >
                <span className="hidden sm:inline">
                    {isEditing
                        ? isSavingEdit
                            ? 'Đang lưu...'
                            : isChanged
                              ? 'Enter để lưu · Esc để huỷ'
                              : 'Chưa có thay đổi · Esc để huỷ'
                        : 'Enter để gửi · Shift + Enter để xuống dòng'}
                </span>
                {length >= COUNTER_VISIBLE_FROM && (
                    <span
                        className={cn(
                            'ml-auto',
                            isTooLong && 'font-semibold text-feedback-danger'
                        )}
                    >
                        {length}/{MAX_CHAT_MESSAGE_LENGTH}
                    </span>
                )}
            </div>
        </form>
    );
}
