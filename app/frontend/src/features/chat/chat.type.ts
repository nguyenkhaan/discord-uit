import type { components } from '@/contract/api-contract';

type Schemas = components['schemas'];

/** Tin nhắn nhận qua socket */
export type ChatMessageDto = Schemas['RealtimeChatMessageResponse'];

/** Lịch sử chat */
export type ChatHistoryResponse = Schemas['ChatMessageHistoryResponse'];
export type ChatHistoryItem = Schemas['ChatMessageHistoryItem'];
export type ChatMessageType = NonNullable<ChatHistoryItem['messageType']>;

/** Tìm kiếm tin nhắn và lịch sử ảnh/tệp/link toàn server */
export type ChatMessageSearchResponse = Schemas['ChatMessageSearchResponse'];
export type ServerMediaSummaryResponse = Schemas['ServerMediaSummaryResponse'];
export type ServerAttachmentPageResponse =
    Schemas['ServerAttachmentPageResponse'];
export type ServerAttachmentItemResponse =
    Schemas['ServerAttachmentItemResponse'];
export type ServerSharedLinkPageResponse =
    Schemas['ServerSharedLinkPageResponse'];
export type ServerSharedLinkItemResponse =
    Schemas['ServerSharedLinkItemResponse'];

/** Trích dẫn tin được trả lời (từ BE) */
export type ChatReplyPreview = Schemas['ChatMessageReplyPreview'];

/** Reaction của một tin (từ BE) */
export type MessageReactionList = Schemas['MessageReactionListResponse'];
export type MessageReactionItem = Schemas['MessageReactionItemResponse'];
export type AddMessageReactionRequest = Schemas['AddMessageReactionRequest'];

/** Reaction hiển thị dưới tin nhắn */
export interface ChatReactionView {
    iconId: string;
    iconImage: string;
    count: number;
    reactedByMe: boolean;
}

/** Xem trước bài diễn đàn / tài liệu được chia sẻ (từ BE); available = false khi nguồn đã bị gỡ */
export type ChatLinkedContent = Schemas['ChatLinkedContentPreview'];
export type ChatShareRequest = Schemas['ChatShareRequest'];
export type ChatLinkedContentType = ChatShareRequest['contentType'];

/** Ảnh đính kèm (từ BE) */
export type ChatAttachmentDto = Schemas['ChatAttachmentResponse'];

/** Kết quả vào room */
export type ServerRoomAuthorization =
    Schemas['RealtimeServerAuthorizationResponse'];

/** Kết quả sửa / thu hồi tin (PATCH, DELETE) */
export type ChatMessageResponse = Schemas['ChatMessageResponse'];
export type EditChatMessageRequest = Schemas['EditChatMessageRequest'];
export type DeleteChatMessageRequest = Schemas['DeleteChatMessageRequest'];

/* Type socket, theo realtime-gateway/src/contracts/realtime.ts */
export interface SocketError {
    code: string;
    message: string;
    retryable: boolean;
}

export type SocketAck<TData> =
    { ok: true; data: TData } | { ok: false; error: SocketError };

export interface ServerRoomCommand {
    serverId: string;
}

/** Event khi reaction thay đổi, theo MessageReactionUpdatedEventSchema của gateway */
export interface MessageReactionUpdatedEvent {
    serverId: string;
    messageId: string;
    reactions: {
        iconId: string;
        iconImage: string;
        name: string;
        count: number;
    }[];
}

export interface ChatSendCommand {
    serverId: string;
    clientRequestId: string;
    contentText: string;
    /** Bỏ trống khi không reply */
    replyToMessageId?: string;
    /** Id ảnh đã upload, bỏ trống khi không có ảnh */
    attachmentMediaIds?: string[];
}

/** Tin được trả lời, dùng cho trích dẫn và thanh "Đang trả lời" */
export interface ChatReplyView {
    messageId: string;
    senderUserId: string;
    /** null khi tin gốc đã thu hồi */
    contentText: string | null;
    isDeleted: boolean;
}

/** Ảnh hoặc tệp hiển thị trong tin; url là link xem trước trên máy khi đang gửi */
export interface ChatAttachmentView {
    key: string;
    /** null khi BE không tạo được link */
    url: string | null;
    fileName: string;
    mimeType?: string;
    sizeBytes?: number;
}

/** Trạng thái gửi của tin nhắn */
export type ChatDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatMessageView {
    /** Key để render danh sách */
    key: string;
    messageId?: string;
    clientRequestId?: string;
    senderUserId: string;
    contentText: string;
    messageType?: ChatMessageType;
    createdAt: string;
    editedAt?: string;
    status: ChatDeliveryStatus;
    isDeleted: boolean;
    errorMessage?: string;
    replyTo?: ChatReplyView;
    attachments?: ChatAttachmentView[];
    /** Bài diễn đàn / tài liệu được chia sẻ trong tin */
    linkedContent?: ChatLinkedContent;
}

/** Trạng thái kết nối phòng chat */
export type ChatConnectionStatus =
    | 'connecting'
    | 'joined'
    | 'reconnecting'
    | 'not-member'
    | 'unauthenticated'
    | 'error';

/** Ảnh đã chọn trong ô nhập, chưa upload */
export interface ChatAttachmentDraft {
    id: string;
    file: File;
    previewUrl: string;
}
