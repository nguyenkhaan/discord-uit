import { Download, FileText, ImageOff } from 'lucide-react';
import { useState } from 'react';

import { isImageAttachment } from '@/features/chat/chat.attachments';
import { ChatImageViewer } from '@/features/chat/components/ChatImageViewer';
import type { ChatAttachmentView } from '@/features/chat/chat.type';
import { formatFileSize } from '@/features/documents/document.format';
import { cn } from '@/lib/utils';

interface ChatMessageAttachmentsProps {
    attachments: ChatAttachmentView[];
    /** Chỉ cho bấm xem ảnh / tải tệp khi tin đã gửi xong */
    isLinkable: boolean;
}

/** Lưới ảnh và danh sách tệp đính kèm trong tin nhắn */
export function ChatMessageAttachments({
    attachments,
    isLinkable,
}: ChatMessageAttachmentsProps) {
    const [viewerIndex, setViewerIndex] = useState<number | null>(null);
    const images = attachments.filter((item) =>
        isImageAttachment(item.mimeType, item.fileName)
    );
    const files = attachments.filter(
        (item) => !isImageAttachment(item.mimeType, item.fileName)
    );
    const isSingle = images.length === 1;

    return (
        <div className="flex flex-col gap-1.5">
            {images.length > 0 && (
                <ul
                    aria-label="Ảnh đính kèm"
                    className={cn(
                        'grid gap-1',
                        isSingle ? 'grid-cols-1' : 'grid-cols-2',
                        images.length > 4 && 'sm:grid-cols-3'
                    )}
                >
                    {images.map((attachment, index) => (
                        <li key={attachment.key}>
                            <ChatAttachmentImage
                                attachment={attachment}
                                isSingle={isSingle}
                                onOpen={
                                    isLinkable
                                        ? () => setViewerIndex(index)
                                        : undefined
                                }
                            />
                        </li>
                    ))}
                </ul>
            )}

            {files.length > 0 && (
                <ul aria-label="Tệp đính kèm" className="flex flex-col gap-1.5">
                    {files.map((file) => {
                        const content = (
                            <>
                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-ink">
                                    <FileText
                                        aria-hidden="true"
                                        size={16}
                                        strokeWidth={1.6}
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-label font-medium text-strong">
                                        {file.fileName}
                                    </span>
                                    {file.sizeBytes != null && (
                                        <span className="block text-caption text-faint tabular-nums">
                                            {formatFileSize(file.sizeBytes)}
                                        </span>
                                    )}
                                </span>
                                {isLinkable && file.url && (
                                    <Download
                                        aria-hidden="true"
                                        size={15}
                                        strokeWidth={1.6}
                                        className="shrink-0 text-muted"
                                    />
                                )}
                            </>
                        );
                        return (
                            <li key={file.key}>
                                {isLinkable && file.url ? (
                                    <a
                                        href={file.url}
                                        download={file.fileName}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex max-w-xs items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                                    >
                                        {content}
                                    </a>
                                ) : (
                                    <div className="flex max-w-xs items-center gap-2.5 rounded-xl border border-line bg-raised px-3 py-2 opacity-80">
                                        {content}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            {viewerIndex !== null && (
                <ChatImageViewer
                    images={images}
                    onClose={() => setViewerIndex(null)}
                    startIndex={viewerIndex}
                />
            )}
        </div>
    );
}

interface ChatAttachmentImageProps {
    attachment: ChatAttachmentView;
    isSingle: boolean;
    /** Không truyền khi tin đang gửi */
    onOpen?: () => void;
}

/** Một ảnh; lỗi tải (link hết hạn) thì hiện ô báo lỗi */
function ChatAttachmentImage({
    attachment,
    isSingle,
    onOpen,
}: ChatAttachmentImageProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const url = attachment.url;
    const hasError = !url || failedUrl === url;
    const sizeClass = isSingle
        ? 'max-h-72 w-auto max-w-full sm:max-w-xs'
        : 'aspect-square size-28 sm:size-32';

    if (hasError) {
        return (
            <div
                className={cn(
                    'grid place-items-center gap-1 rounded-xl border border-line bg-raised p-3 text-center text-caption text-muted',
                    isSingle ? 'h-32 w-48' : 'aspect-square size-28 sm:size-32'
                )}
                role="img"
                aria-label={`Không tải được ảnh ${attachment.fileName}`}
            >
                <ImageOff aria-hidden="true" className="size-5" />
                <span>Không tải được ảnh. Tải lại trang để thử lại.</span>
            </div>
        );
    }

    const image = (
        <img
            alt={attachment.fileName}
            className={cn(
                'rounded-xl border border-rule bg-raised object-cover',
                sizeClass
            )}
            loading="lazy"
            onError={() => setFailedUrl(url)}
            src={url}
        />
    );

    if (!onOpen) return image;

    return (
        <button
            aria-label={`Xem ảnh ${attachment.fileName}`}
            className="block cursor-zoom-in rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            onClick={onOpen}
            type="button"
        >
            {image}
        </button>
    );
}
