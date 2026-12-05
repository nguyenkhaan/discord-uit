import { ChevronRight, Image, Link2 } from 'lucide-react';
import { useState } from 'react';

import type {
    SharedChatImage,
    SharedChatLink,
} from '@/features/chat/chat.utils';
import { ServerSharedImages } from '@/features/server/components/ServerSharedImages';
import { ServerSharedLinks } from '@/features/server/components/ServerSharedLinks';
import { cn } from '@/lib/utils';

/** Khối "Ảnh & tệp" ở cột phải server (U10): lưới ảnh và các dòng đếm. */
export function ServerMediaSection({
    sharedImages,
    sharedLinks,
    getSenderName,
}: {
    sharedImages: SharedChatImage[];
    sharedLinks: SharedChatLink[];
    getSenderName: (userId: string) => string;
}) {
    const [showLinks, setShowLinks] = useState(false);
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
            <ServerSharedImages images={sharedImages} />
            <div className="mt-2 flex flex-col">
                <div className={rowClass}>
                    <Image
                        size={16}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-faint"
                    />
                    <span className="flex-1 tabular-nums">
                        {sharedImages.length} ảnh
                    </span>
                </div>
                <button
                    type="button"
                    aria-expanded={showLinks}
                    disabled={sharedLinks.length === 0}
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
                        {sharedLinks.length} link
                    </span>
                    {sharedLinks.length > 0 && (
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
                        <ServerSharedLinks
                            getSenderName={getSenderName}
                            links={sharedLinks}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}
