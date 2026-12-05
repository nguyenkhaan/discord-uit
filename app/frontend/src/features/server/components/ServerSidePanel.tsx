import { Phone, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { useHomeOverview } from '@/features/dashboard/dashboard.hooks';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { ServerInfoTab } from '@/features/server/components/ServerInfoTab';
import { ServerMembersTab } from '@/features/server/components/ServerMembersTab';
import type {
    ServerMemberResponse,
    ServerResponse,
} from '@/features/server/server.type';
import type {
    SharedChatImage,
    SharedChatLink,
} from '@/features/chat/chat.utils';

interface ServerSidePanelProps {
    server: ServerResponse;
    members: ServerMemberResponse[];
    isMembersLoading: boolean;
    isMembersError: boolean;
    onRetryMembers: () => void;
    currentUserId?: string;
    sharedLinks: SharedChatLink[];
    sharedImages: SharedChatImage[];
    getSenderName: (userId: string) => string;
    /** Đóng panel trên màn hình nhỏ */
    onClose: () => void;
}

export function ServerSidePanel({
    server,
    members,
    isMembersLoading,
    isMembersError,
    onRetryMembers,
    currentUserId,
    sharedLinks,
    sharedImages,
    getSenderName,
    onClose,
}: ServerSidePanelProps) {
    const overview = useHomeOverview();
    const live = Boolean(
        server.id && overview.data?.callingServerIds?.includes(server.id)
    );

    return (
        <aside
            aria-label="Thông tin server"
            className="flex h-full w-full flex-col overflow-hidden bg-surface"
        >
            <div className="flex items-center justify-end px-2 pt-2 lg:hidden">
                <Button
                    aria-label="Đóng bảng thông tin"
                    className="size-9 min-h-9"
                    onClick={onClose}
                    size="icon"
                    variant="ghost"
                >
                    <X aria-hidden="true" className="size-5" />
                </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:pt-3">
                <div className="space-y-5">
                    <div className="overflow-hidden rounded-xl border border-line">
                        <PlaceholderPic
                            seed={server.id || ''}
                            className="h-[120px] w-full"
                        />
                        <div className="relative -mt-7 px-4 pb-4">
                            {server.groupImageUrl ? (
                                <ServerAvatar
                                    name={server.name}
                                    imageUrl={server.groupImageUrl}
                                    size="lg"
                                    className="size-14 border-[3px] border-surface"
                                />
                            ) : (
                                <PlaceholderPic
                                    seed={server.id || ''}
                                    variant="server"
                                    className="size-14 rounded-2xl border-[3px] border-surface"
                                />
                            )}
                            <h2 className="mt-2 font-bold text-strong">
                                {server.name || 'Server'}
                            </h2>
                            <p className="text-label text-muted">
                                {server.description ||
                                    'Server này chưa có mô tả.'}
                            </p>
                        </div>
                    </div>
                    {live && (
                        <div className="rounded-xl border border-accent bg-surface p-4">
                            <p className="text-label font-semibold text-strong">
                                <span className="mr-2 rounded-full bg-neg px-2 py-1 text-caption text-on-accent">
                                    LIVE
                                </span>
                                Cuộc gọi đang diễn ra
                            </p>
                            <Link
                                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-label text-on-accent hover:bg-accent-hover"
                                to={`/servers/${server.id}/call`}
                                target={'_blank'}
                                rel="noopener noreferrer"
                            >
                                <Phone aria-hidden="true" className="size-4" />
                                Tham gia
                            </Link>
                        </div>
                    )}
                    <section>
                        <h2 className="mb-3 text-section font-semibold text-strong">
                            Thành viên · {server.memberCount ?? members.length}
                        </h2>
                        <ServerMembersTab
                            canManage={server.myRole === 'OWNER'}
                            currentUserId={currentUserId}
                            isError={isMembersError}
                            isLoading={isMembersLoading}
                            members={members}
                            onRetry={onRetryMembers}
                            serverId={server.id ?? ''}
                        />
                    </section>
                    <ServerInfoTab
                        getSenderName={getSenderName}
                        server={server}
                        sharedImages={sharedImages}
                        sharedLinks={sharedLinks}
                    />
                </div>
            </div>
        </aside>
    );
}
