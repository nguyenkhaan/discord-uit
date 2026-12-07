import { privateClient } from '@/api/client';
import type {
    ChatMessageDto,
    ChatShareRequest,
} from '@/features/chat/chat.type';

/** POST /servers/{serverId}/messages/shares — gửi lại cùng clientRequestId không tạo tin trùng */
export async function shareToServer(
    serverId: string,
    body: ChatShareRequest
): Promise<ChatMessageDto> {
    const response = await privateClient.post<ChatMessageDto>(
        `/servers/${serverId}/messages/shares`,
        body
    );
    return response.data;
}
