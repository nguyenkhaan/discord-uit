import { privateClient } from '@/api/client';
import type {
    ChatAttachmentDto,
    AddMessageReactionRequest,
    ChatHistoryResponse,
    ChatMessageSearchResponse,
    MessageReactionList,
    ChatMessageResponse,
    EditChatMessageRequest,
    DeleteChatMessageRequest,
    ServerAttachmentPageResponse,
    ServerMediaSummaryResponse,
    ServerSharedLinkPageResponse,
} from '@/features/chat/chat.type';

export const CHAT_HISTORY_PAGE_SIZE = 30;

/** Lấy lịch sử chat, `before` là cursor của trang trước */
export async function getChatHistory(
    serverId: string,
    before?: string,
    limit: number = CHAT_HISTORY_PAGE_SIZE
): Promise<ChatHistoryResponse> {
    const response = await privateClient.get<ChatHistoryResponse>(
        `/servers/${serverId}/messages`,
        { params: { before, limit } }
    );

    return response.data;
}

/** Upload 1 ảnh để gửi kèm tin nhắn */
export async function uploadChatAttachment(
    serverId: string,
    file: File
): Promise<ChatAttachmentDto> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await privateClient.post<ChatAttachmentDto>(
        `/servers/${serverId}/attachments`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    return response.data;
}

function reactionsUrl(serverId: string, messageId: string): string {
    return `/servers/${serverId}/messages/${messageId}/reactions`;
}

/** Lấy danh sách reaction của một tin nhắn */
export async function getMessageReactions(
    serverId: string,
    messageId: string
): Promise<MessageReactionList> {
    const response = await privateClient.get<MessageReactionList>(
        reactionsUrl(serverId, messageId)
    );

    return response.data;
}

/** Thả hoặc đổi reaction của mình */
export async function addMessageReaction(
    serverId: string,
    messageId: string,
    iconId: string
): Promise<MessageReactionList> {
    const body: AddMessageReactionRequest = { iconId };

    const response = await privateClient.post<MessageReactionList>(
        reactionsUrl(serverId, messageId),
        body
    );

    return response.data;
}

/** Sửa nội dung một tin nhắn */
export async function editChatMessage(
    serverId: string,
    messageId: string,
    contentText: string
): Promise<ChatMessageResponse> {
    const body: EditChatMessageRequest = { contentText };

    const response = await privateClient.patch<ChatMessageResponse>(
        `/servers/${serverId}/messages/${messageId}`,
        body
    );

    return response.data;
}

/** Bỏ reaction của mình */
export async function removeMessageReaction(
    serverId: string,
    messageId: string
): Promise<MessageReactionList> {
    const response = await privateClient.delete<MessageReactionList>(
        reactionsUrl(serverId, messageId)
    );

    return response.data;
}

/** Thu hồi (xoá mềm) một tin nhắn; owner gỡ tin người khác phải kèm lý do */
export async function deleteChatMessage(
    serverId: string,
    messageId: string,
    reason?: string
): Promise<ChatMessageResponse> {
    const body: DeleteChatMessageRequest | undefined = reason
        ? { reason }
        : undefined;

    // Axios: body của DELETE phải đặt trong `data`
    const response = await privateClient.delete<ChatMessageResponse>(
        `/servers/${serverId}/messages/${messageId}`,
        { data: body }
    );

    return response.data;
}

/** Tìm tin nhắn trên toàn lịch sử server */
export async function searchChatMessages(
    serverId: string,
    query: string,
    page = 0,
    size = 20
): Promise<ChatMessageSearchResponse> {
    const response = await privateClient.get<ChatMessageSearchResponse>(
        `/servers/${serverId}/messages/search`,
        { params: { q: query, page, size } }
    );
    return response.data;
}

/** Đếm tổng ảnh, tệp và link trên toàn lịch sử server */
export async function getServerMediaSummary(
    serverId: string
): Promise<ServerMediaSummaryResponse> {
    const response = await privateClient.get<ServerMediaSummaryResponse>(
        `/servers/${serverId}/media-summary`
    );
    return response.data;
}

/** Danh sách ảnh hoặc tệp trên toàn lịch sử server */
export async function getServerAttachments(
    serverId: string,
    kind: 'image' | 'file',
    page = 0,
    size = 20
): Promise<ServerAttachmentPageResponse> {
    const response = await privateClient.get<ServerAttachmentPageResponse>(
        `/servers/${serverId}/attachments`,
        { params: { kind, page, size } }
    );
    return response.data;
}

/** Danh sách link và nội dung đã chia sẻ trên toàn lịch sử server */
export async function getServerSharedLinks(
    serverId: string,
    page = 0,
    size = 20
): Promise<ServerSharedLinkPageResponse> {
    const response = await privateClient.get<ServerSharedLinkPageResponse>(
        `/servers/${serverId}/links`,
        { params: { page, size } }
    );
    return response.data;
}
