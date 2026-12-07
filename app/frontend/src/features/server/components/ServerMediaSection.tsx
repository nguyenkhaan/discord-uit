import { ChevronRight, Download, FileText, Image, Link2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    useServerAttachments,
    useServerMediaSummary,
    useServerSharedLinks,
} from '@/features/chat/chat.hooks';
import type {
    SharedChatImage,
    SharedChatLink,
} from '@/features/chat/chat.utils';
import { formatFileSize } from '@/features/documents/document.format';
import { ServerSharedImages } from '@/features/server/components/ServerSharedImages';
import { ServerSharedLinks } from '@/features/server/components/ServerSharedLinks';
import { cn } from '@/lib/utils';

/** Khối "Ảnh & tệp" ở cột phải server (U10): lưới ảnh, tệp đính kèm và link toàn lịch sử. */
export function ServerMediaSection({
    serverId = '',
    sharedImages,
    sharedLinks,
    getSenderName,
}: {
    serverId?: string;
    sharedImages: SharedChatImage[];
    sharedLinks: SharedChatLink[];
    getSenderName: (userId: string) => string;
}) {
    const [showFiles, setShowFiles] = useState(false);
    const [showLinks, setShowLinks] = useState(false);

    const summary = useServerMediaSummary(serverId);
    const historyImages = useServerAttachments(
        serverId,
        'image',
        Boolean(serverId)
    );
    const historyFiles = useServerAttachments(
        serverId,
        'file',
        Boolean(serverId) && showFiles
    );
    const historyLinks = useServerSharedLinks(
        serverId,
        Boolean(serverId) && showLinks
    );

    const displayImages = useMemo<SharedChatImage[]>(() => {
        const items = historyImages.data?.items;
        if (!items || items.length === 0) return sharedImages;
        return items.map((item) => ({
            key: item.mediaId ?? `${item.messageId}-${item.fileName}`,
            url: item.url ?? null,
            fileName: item.fileName ?? 'Ảnh',
            messageId: item.messageId ?? '',
            senderUserId: item.senderUserId ?? '',
            createdAt: item.createdAt ?? '',
        }));
    }, [historyImages.data, sharedImages]);

    const imageCount = summary.data?.imageCount ?? displayImages.length;
    const fileCount = summary.data?.fileCount ?? 0;
    const linkCount = summary.data?.linkCount ?? sharedLinks.length;

    const rowClass =
        'flex w-full items-center gap-2.5 border-b border-rule py-2 text-left text-caption text-default transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default';

    return (
        <section aria-labelledby="server-media">
            <h2
                id="server-media"
                className="mb-3 text-section font-semibold text-strong"
            >
                Ảnh &amp; tệp
            </h2>
            <ServerSharedImages images={displayImages} />
            <div className="mt-2 flex flex-col">
                <div className={rowClass}>
                    <Image
                        size={16}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-faint"
                    />
                    <span className="flex-1 tabular-nums">
                        {imageCount} ảnh
                    </span>
                </div>
                <button
                    type="button"
                    aria-expanded={showFiles}
                    disabled={fileCount === 0}
                    onClick={() => setShowFiles((open) => !open)}
                    className={rowClass}
                >
                    <FileText
                        size={16}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-faint"
                    />
                    <span className="flex-1 tabular-nums">{fileCount} tệp</span>
                    {fileCount > 0 && (
                        <ChevronRight
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className={cn(
                                'text-faint transition-transform',
                                showFiles && 'rotate-90'
                            )}
                        />
                    )}
                </button>
                {showFiles && (
                    <div className="py-2">
                        {historyFiles.isPending ? (
                            <p className="text-caption text-faint">
                                Đang tải tệp…
                            </p>
                        ) : (historyFiles.data?.items?.length ?? 0) === 0 ? (
                            <p className="text-caption text-faint">
                                Chưa có tệp nào.
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-1.5">
                                {historyFiles.data?.items?.map((file) => (
                                    <li
                                        key={
                                            file.mediaId ??
                                            `${file.messageId}-${file.fileName}`
                                        }
                                    >
                                        {file.url ? (
                                            <a
                                                href={file.url}
                                                download={file.fileName}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-caption transition-colors hover:bg-hovered"
                                            >
                                                <FileText
                                                    aria-hidden="true"
                                                    size={14}
                                                    className="shrink-0 text-accent-ink"
                                                />
                                                <span className="min-w-0 flex-1 truncate font-medium text-strong">
                                                    {file.fileName}
                                                </span>
                                                {file.sizeBytes != null && (
                                                    <span className="shrink-0 text-faint tabular-nums">
                                                        {formatFileSize(
                                                            file.sizeBytes
                                                        )}
                                                    </span>
                                                )}
                                                <Download
                                                    aria-hidden="true"
                                                    size={13}
                                                    className="shrink-0 text-muted"
                                                />
                                            </a>
                                        ) : (
                                            <div className="flex items-center gap-2 rounded-lg border border-line bg-raised px-2.5 py-1.5 text-caption text-muted">
                                                <FileText
                                                    aria-hidden="true"
                                                    size={14}
                                                    className="shrink-0"
                                                />
                                                <span className="truncate">
                                                    {file.fileName}
                                                </span>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
                <button
                    type="button"
                    aria-expanded={showLinks}
                    disabled={linkCount === 0}
                    onClick={() => setShowLinks((open) => !open)}
                    className={rowClass}
                >
                    <Link2
                        size={16}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-faint"
                    />
                    <span className="flex-1 tabular-nums">
                        {linkCount} link
                    </span>
                    {linkCount > 0 && (
                        <ChevronRight
                            size={16}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className={cn(
                                'text-faint transition-transform',
                                showLinks && 'rotate-90'
                            )}
                        />
                    )}
                </button>
                {showLinks && (
                    <div className="pt-2">
                        {historyLinks.data?.items &&
                        historyLinks.data.items.length > 0 ? (
                            <ul className="flex flex-col gap-1.5">
                                {historyLinks.data.items.map((link, index) => {
                                    const href = link.url ?? '#';
                                    const isInternal = href.startsWith('/');
                                    const label = link.title || href;
                                    return (
                                        <li
                                            key={`${link.messageId}-${href}-${index}`}
                                        >
                                            {isInternal ? (
                                                <Link
                                                    to={href}
                                                    className="block truncate rounded-lg px-2 py-1 text-caption text-accent-ink hover:bg-hovered hover:underline"
                                                >
                                                    {label}
                                                </Link>
                                            ) : (
                                                <a
                                                    href={href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block truncate rounded-lg px-2 py-1 text-caption text-accent-ink hover:bg-hovered hover:underline"
                                                >
                                                    {label}
                                                </a>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <ServerSharedLinks
                                getSenderName={getSenderName}
                                links={sharedLinks}
                            />
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
