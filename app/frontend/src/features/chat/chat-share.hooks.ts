import { useMutation, useQueryClient } from '@tanstack/react-query';

import { shareToServer } from '@/features/chat/chat-share.service';
import { chatKeys } from '@/features/chat/chat.keys';
import type { ChatShareRequest } from '@/features/chat/chat.type';

/** Chia sẻ bài diễn đàn / tài liệu vào server; xong thì tải lại lịch sử chat của server đó */
export function useShareToServerMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            serverId,
            body,
        }: {
            serverId: string;
            body: ChatShareRequest;
        }) => shareToServer(serverId, body),
        onSuccess: (_message, { serverId }) =>
            queryClient.invalidateQueries({
                queryKey: chatKeys.history(serverId),
            }),
    });
}
