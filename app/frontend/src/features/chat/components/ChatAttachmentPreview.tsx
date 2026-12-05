import { FileText, X } from 'lucide-react';

import type { ChatAttachmentDraft } from '@/features/chat/chat.type';

interface ChatAttachmentPreviewProps {
    attachments: ChatAttachmentDraft[];
    onRemove: (id: string) => void;
}

/** Xem trước các ảnh hoặc tệp đã chọn */
export function ChatAttachmentPreview({
    attachments,
    onRemove,
}: ChatAttachmentPreviewProps) {
    if (attachments.length === 0) return null;

    return (
        <ul aria-label="Tệp đã chọn" className="mb-2 flex flex-wrap gap-2">
            {attachments.map((attachment) => (
                <li className="relative" key={attachment.id}>
                    {attachment.previewUrl ? (
                        <img
                            alt={attachment.file.name}
                            className="size-16 rounded-lg border border-rule object-cover"
                            src={attachment.previewUrl}
                            title={attachment.file.name}
                        />
                    ) : (
                        <div
                            className="flex h-16 max-w-52 items-center gap-2 rounded-lg border border-line bg-raised px-3 pr-5 text-caption text-default"
                            title={attachment.file.name}
                        >
                            <FileText
                                aria-hidden="true"
                                className="size-4 shrink-0 text-accent-ink"
                            />
                            <span className="truncate font-medium">
                                {attachment.file.name}
                            </span>
                        </div>
                    )}
                    <button
                        aria-label={`Bỏ tệp ${attachment.file.name}`}
                        className="absolute -right-1.5 -top-1.5 grid size-6 cursor-pointer place-items-center rounded-full border border-white/20 bg-stage text-stage-ink shadow-e1 transition-colors hover:bg-neg-fill hover:text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        onClick={() => onRemove(attachment.id)}
                        type="button"
                    >
                        <X aria-hidden="true" className="size-3.5" />
                    </button>
                </li>
            ))}
        </ul>
    );
}
