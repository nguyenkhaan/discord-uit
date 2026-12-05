import {
    CircleAlert,
    CornerUpLeft,
    Pencil,
    Phone,
    PhoneOff,
    RotateCw,
    Undo2,
} from 'lucide-react';

import { Button } from '@/components/common/Button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { chatBubbleVariants } from '@/features/chat/components/chatBubbleVariants';
import { ChatLinkedContentCard } from '@/features/chat/components/ChatLinkedContentCard';
import { ChatMessageAttachments } from '@/features/chat/components/ChatMessageAttachments';
import { ChatMessageContent } from '@/features/chat/components/ChatMessageContent';
import { ChatReactionBar } from '@/features/chat/components/ChatReactionBar';
import { ChatReactionPicker } from '@/features/chat/components/ChatReactionPicker';
import { ChatReplyQuote } from '@/features/chat/components/ChatReplyQuote';
import { useChatReactions } from '@/features/chat/chat.hooks';
import type { ChatMessageView } from '@/features/chat/chat.type';
import {
    chatMessageElementId,
    DELETED_MESSAGE_TEXT,
    EDITED_MESSAGE_LABEL,
    formatChatTime,
    toReplyTarget,
} from '@/features/chat/chat.utils';
import {
    DropdownMenu,
    type DropdownMenuItem,
} from '@/components/common/DropdownMenu';
import type { ChatMessageActions } from '@/features/chat/chat.utils';
import { cn } from '@/lib/utils';

interface ChatMessageItemProps {
    serverId: string;
    message: ChatMessageView;
    senderName: string;
    senderAvatarUrl?: string | null;
    isOwn: boolean;
    isGroupStart: boolean;
    onRetry: (clientRequestId: string) => void;
    onReply: (message: ChatMessageView) => void;
    /** Tên người viết tin được trả lời */
    replySenderName?: string;
    actions: ChatMessageActions;
    onEdit: (message: ChatMessageView) => void;
    onRecall: (message: ChatMessageView) => void;
}

/** Tin nhắn cùng người gửi liền nhau dùng chung avatar và tên. */
export function ChatMessageItem({
    serverId,
    message,
    senderName,
    senderAvatarUrl,
    isOwn,
    isGroupStart,
    onRetry,
    onReply,
    replySenderName,
    actions,
    onEdit,
    onRecall,
}: ChatMessageItemProps) {
    const time = formatChatTime(message.createdAt);
    const isSystemMessage =
        message.messageType === 'CALL_STARTED' ||
        message.messageType === 'CALL_ENDED';
    const bubbleTone = message.isDeleted ? 'deleted' : isOwn ? 'own' : 'other';
    const canReply = !isSystemMessage && toReplyTarget(message) !== null;
    // Chỉ tin người dùng đã gửi xong và chưa thu hồi mới có reaction
    const reactions = useChatReactions(serverId, message.messageId, canReply);

    if (isSystemMessage) {
        const Icon = message.messageType === 'CALL_ENDED' ? PhoneOff : Phone;
        return (
            <div
                role="status"
                id={
                    message.messageId
                        ? chatMessageElementId(message.messageId)
                        : undefined
                }
                className="flex justify-center px-4 py-1.5 sm:px-6"
            >
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-3 py-1 text-caption text-muted">
                    <Icon
                        aria-hidden="true"
                        size={13}
                        strokeWidth={1.6}
                        className={
                            message.messageType === 'CALL_STARTED'
                                ? 'text-pos'
                                : 'text-faint'
                        }
                    />
                    <span>{message.contentText}</span>
                    {time && (
                        <time
                            className="text-faint tabular-nums"
                            dateTime={message.createdAt}
                        >
                            {time}
                        </time>
                    )}
                </span>
            </div>
        );
    }
    const menuItems: DropdownMenuItem[] = [
        ...(actions.canEdit
            ? [
                  {
                      key: 'edit',
                      label: 'Sửa',
                      icon: Pencil,
                      onSelect: () => onEdit(message),
                  },
              ]
            : []),
        ...(actions.canRecall
            ? [
                  {
                      key: 'recall',
                      label: 'Thu hồi',
                      icon: Undo2,
                      tone: 'danger' as const,
                      onSelect: () => onRecall(message),
                  },
              ]
            : []),
    ];
    const attachments = message.isDeleted ? [] : (message.attachments ?? []);
    const linkedContent = message.isDeleted ? undefined : message.linkedContent;
    // Tin chỉ có ảnh thì không hiện bong bóng chữ rỗng
    const hasBubble = message.isDeleted || message.contentText.trim() !== '';

    return (
        <article
            aria-label={`${isOwn ? 'Bạn' : senderName}, ${time}`}
            id={
                message.messageId
                    ? chatMessageElementId(message.messageId)
                    : undefined
            }
            tabIndex={-1}
            className={cn(
                'group flex scroll-mt-4 justify-start gap-3 px-4 outline-none transition-colors hover:bg-hovered focus:bg-accent-soft/60 sm:px-6',
                isGroupStart ? 'pt-1.5 pb-1.5' : 'pb-1.5'
            )}
        >
            <div className="w-9 shrink-0">
                {isGroupStart && (
                    <UserAvatar
                        name={senderName}
                        src={senderAvatarUrl}
                        size={36}
                    />
                )}
            </div>

            <div className={cn('flex min-w-0 flex-1 flex-col items-start')}>
                {isGroupStart && (
                    <p className="flex items-baseline gap-2">
                        <span className="truncate text-label font-semibold text-strong">
                            {senderName}
                        </span>
                        <time
                            className="text-caption text-faint"
                            dateTime={message.createdAt}
                        >
                            {time}
                        </time>
                        {message.editedAt && !message.isDeleted && (
                            <span
                                className="text-caption text-faint"
                                title={`Đã sửa lúc ${formatChatTime(message.editedAt)}`}
                            >
                                {EDITED_MESSAGE_LABEL}
                            </span>
                        )}
                    </p>
                )}

                {message.replyTo && (
                    <ChatReplyQuote
                        isOwn={false}
                        reply={message.replyTo}
                        senderName={replySenderName ?? 'Thành viên'}
                    />
                )}

                {!isGroupStart && message.editedAt && !message.isDeleted && (
                    <p
                        className="text-caption text-faint"
                        title={`Đã sửa lúc ${formatChatTime(message.editedAt)}`}
                    >
                        {EDITED_MESSAGE_LABEL}
                    </p>
                )}

                <div className={cn('flex max-w-full items-center gap-1')}>
                    <div
                        className={cn(
                            'flex min-w-0 flex-col gap-1',
                            'items-start',
                            message.status === 'sending' && 'opacity-60'
                        )}
                        title={time}
                    >
                        {attachments.length > 0 && (
                            <ChatMessageAttachments
                                attachments={attachments}
                                isLinkable={message.status === 'sent'}
                            />
                        )}
                        {hasBubble && (
                            <div
                                className={chatBubbleVariants({
                                    tone: bubbleTone,
                                })}
                            >
                                {message.isDeleted ? (
                                    DELETED_MESSAGE_TEXT
                                ) : (
                                    <ChatMessageContent
                                        content={message.contentText}
                                        tone="default"
                                    />
                                )}
                            </div>
                        )}
                        {linkedContent && (
                            <ChatLinkedContentCard content={linkedContent} />
                        )}
                    </div>

                    {canReply && (
                        <ChatReactionPicker
                            align={isOwn ? 'right' : 'left'}
                            disabled={reactions.isPending}
                            myIconId={reactions.myIconId}
                            onSelect={reactions.react}
                        />
                    )}

                    {canReply && (
                        <Button
                            aria-label={`Trả lời tin của ${isOwn ? 'bạn' : senderName}`}
                            className="size-8 min-h-8 shrink-0 opacity-100 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                            onClick={() => onReply(message)}
                            size="icon"
                            title="Trả lời"
                            variant="ghost"
                        >
                            <CornerUpLeft
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Button>
                    )}
                    {menuItems.length > 0 && (
                        <DropdownMenu
                            className="shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
                            items={menuItems}
                            label={`Tuỳ chọn tin của ${isOwn ? 'bạn' : senderName}`}
                        />
                    )}
                </div>

                {canReply && (
                    <ChatReactionBar
                        disabled={reactions.isPending}
                        onToggle={reactions.react}
                        reactions={reactions.reactions}
                    />
                )}

                {reactions.isError && (
                    <p className="mt-0.5 text-caption text-neg" role="alert">
                        Không thả được cảm xúc. Vui lòng thử lại.
                    </p>
                )}

                {message.status === 'sending' && (
                    <p className="mt-0.5 text-caption text-faint">
                        Đang gửi...
                    </p>
                )}

                {message.status === 'failed' && message.clientRequestId && (
                    <div
                        className="mt-0.5 flex flex-wrap items-center gap-x-2 text-caption text-neg"
                        role="alert"
                    >
                        <CircleAlert aria-hidden="true" className="size-3.5" />
                        <span>{message.errorMessage ?? 'Không gửi được.'}</span>
                        <Button
                            className="min-h-7 px-2 text-caption"
                            onClick={() =>
                                message.clientRequestId &&
                                onRetry(message.clientRequestId)
                            }
                            size="md"
                            variant="ghost"
                        >
                            <RotateCw aria-hidden="true" className="size-3.5" />
                            Gửi lại
                        </Button>
                    </div>
                )}
            </div>
        </article>
    );
}
