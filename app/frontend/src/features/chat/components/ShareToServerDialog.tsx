import { CheckCircle2 } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Modal } from '@/components/common/Modal';
import { useShareToServerMutation } from '@/features/chat/chat-share.hooks';
import type { ChatLinkedContentType } from '@/features/chat/chat.type';
import { MAX_CHAT_MESSAGE_LENGTH } from '@/features/chat/chat.utils';
import { useServerList } from '@/features/server/server.hooks';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';

const SHARE_ERRORS: Partial<Record<number, string>> = {
    400: 'Lời nhắn không hợp lệ.',
    404: 'Bạn không còn ở server này hoặc nội dung không còn công khai.',
};

interface ShareToServerDialogProps {
    contentType: ChatLinkedContentType;
    contentId: string;
    title: string;
    onClose: () => void;
}

/** Chọn server đang hoạt động của mình và gửi nội dung kèm lời nhắn tuỳ chọn */
export function ShareToServerDialog({
    contentType,
    contentId,
    title,
    onClose,
}: ShareToServerDialogProps) {
    const noteId = useId();
    const serversQuery = useServerList();
    const shareMutation = useShareToServerMutation();
    // Giữ nguyên khi bấm gửi lại để BE không tạo tin trùng
    const [clientRequestId] = useState(() => crypto.randomUUID());
    const [serverId, setServerId] = useState<string | null>(null);
    const [note, setNote] = useState('');

    const servers = (serversQuery.data ?? []).filter(
        (server) => server.id && server.status === 'ACTIVE'
    );
    const sharedTo = shareMutation.isSuccess
        ? servers.find(
              (server) => server.id === shareMutation.variables.serverId
          )
        : undefined;

    function share() {
        if (!serverId) return;
        shareMutation.mutate({
            serverId,
            body: {
                clientRequestId,
                contentType,
                contentId,
                contentText: note.trim() || undefined,
            },
        });
    }

    return (
        <Modal
            footer={
                shareMutation.isSuccess ? (
                    <>
                        <Button
                            onClick={onClose}
                            size="compact"
                            variant="secondary"
                        >
                            Đóng
                        </Button>
                        <Link
                            className={buttonVariants({ size: 'compact' })}
                            to={`/servers/${shareMutation.variables.serverId}`}
                        >
                            Mở server
                        </Link>
                    </>
                ) : (
                    <>
                        <Button
                            disabled={shareMutation.isPending}
                            onClick={onClose}
                            size="compact"
                            variant="secondary"
                        >
                            Hủy
                        </Button>
                        <Button
                            disabled={!serverId || shareMutation.isPending}
                            onClick={share}
                            size="compact"
                        >
                            {shareMutation.isPending
                                ? 'Đang gửi...'
                                : 'Chia sẻ'}
                        </Button>
                    </>
                )
            }
            isCloseDisabled={shareMutation.isPending}
            isOpen
            onClose={onClose}
            size="sm"
            title="Chia sẻ vào server"
        >
            {shareMutation.isSuccess ? (
                <p
                    className="flex items-center gap-2 text-body text-heading"
                    role="status"
                >
                    <CheckCircle2
                        aria-hidden="true"
                        className="size-5 shrink-0 text-feedback-success"
                    />
                    Đã chia sẻ “{title}” vào {sharedTo?.name ?? 'server'}.
                </p>
            ) : (
                <div className="space-y-3">
                    <p className="line-clamp-2 font-semibold text-heading">
                        “{title}”
                    </p>
                    {serversQuery.isPending ? (
                        <div
                            aria-busy="true"
                            className="h-24 animate-pulse rounded-lg bg-surface-subtle"
                        />
                    ) : serversQuery.isError ? (
                        <p
                            className="text-body-sm text-feedback-danger"
                            role="alert"
                        >
                            Không tải được danh sách server.
                        </p>
                    ) : servers.length === 0 ? (
                        <p className="text-body-sm text-muted">
                            Bạn chưa tham gia server nào đang hoạt động.
                        </p>
                    ) : (
                        <fieldset>
                            <legend className="mb-1.5 text-sm font-semibold text-heading">
                                Chọn server
                            </legend>
                            <div className="max-h-56 space-y-1 overflow-y-auto">
                                {servers.map((server) => (
                                    <label
                                        className={cn(
                                            'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors',
                                            serverId === server.id
                                                ? 'border-brand bg-brand-subtle'
                                                : 'border-line-subtle hover:bg-surface-subtle'
                                        )}
                                        key={server.id}
                                    >
                                        <input
                                            checked={serverId === server.id}
                                            className="accent-brand"
                                            disabled={shareMutation.isPending}
                                            name="share-server"
                                            onChange={() =>
                                                setServerId(server.id ?? null)
                                            }
                                            type="radio"
                                        />
                                        <span className="truncate font-medium text-heading">
                                            {server.name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-semibold text-heading"
                            htmlFor={noteId}
                        >
                            Lời nhắn (không bắt buộc)
                        </label>
                        <textarea
                            className="block min-h-20 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-body outline-none focus:border-brand focus:ring-3 focus:ring-focus/20"
                            disabled={shareMutation.isPending}
                            id={noteId}
                            maxLength={MAX_CHAT_MESSAGE_LENGTH}
                            onChange={(event) => setNote(event.target.value)}
                            placeholder="Viết gì đó về nội dung này..."
                            value={note}
                        />
                    </div>
                    {shareMutation.isError && (
                        <p
                            className="rounded-lg bg-danger-subtle px-3 py-2 text-body-sm text-feedback-danger"
                            role="alert"
                        >
                            {getApiErrorMessage(
                                shareMutation.error,
                                SHARE_ERRORS,
                                'Không chia sẻ được. Vui lòng thử lại.'
                            )}
                        </p>
                    )}
                </div>
            )}
        </Modal>
    );
}
