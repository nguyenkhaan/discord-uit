import { useState } from 'react';

import { Modal } from '@/components/common/Modal';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Tabs } from '@/components/common/Tabs';
import { DirectInviteForm } from '@/features/server/components/DirectInviteForm';
import { InviteLinkTab } from '@/features/server/components/InviteLinkTab';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import type { ServerResponse } from '@/features/server/server.type';

type InviteTab = 'link' | 'direct';

export function ServerInviteTabs({ serverId }: { serverId: string }) {
    const [activeTab, setActiveTab] = useState<InviteTab>('direct');
    const [createdInviteUrl, setCreatedInviteUrl] = useState<string | null>(
        null
    );
    return (
        <Tabs<InviteTab>
            items={[
                {
                    value: 'direct',
                    label: 'Mời trực tiếp',
                    content: (
                        <DirectInviteForm
                            serverId={serverId}
                            onShowLinks={() => setActiveTab('link')}
                        />
                    ),
                },
                {
                    value: 'link',
                    label: 'Link mời',
                    content: (
                        <InviteLinkTab
                            createdInviteUrl={createdInviteUrl}
                            onCreated={setCreatedInviteUrl}
                            serverId={serverId}
                        />
                    ),
                },
            ]}
            label="Cách mời thành viên"
            onValueChange={setActiveTab}
            value={activeTab}
            className="px-6 pb-5 [&>[role=tabpanel]]:pt-5"
        />
    );
}

export function ServerInviteModal({
    server,
    onClose,
}: {
    server: ServerResponse | null;
    onClose: () => void;
}) {
    const serverId = server?.id;
    const title = `Mời vào ${server?.name || 'server'}`;
    return (
        <Modal
            isOpen={Boolean(serverId)}
            onClose={onClose}
            title={title}
            className="max-w-[560px]"
            bodyClassName="p-0"
            renderHeader={(titleId) => (
                <>
                    <PlaceholderPic
                        seed={serverId ?? 'server'}
                        className="h-[110px] w-full"
                    />
                    <div className="-mt-7 flex items-start gap-3 px-6">
                        {server?.groupImageUrl ? (
                            <ServerAvatar
                                name={server.name}
                                imageUrl={server.groupImageUrl}
                                size="lg"
                                className="relative box-content size-14 rounded-2xl border-4 border-surface"
                            />
                        ) : (
                            <PlaceholderPic
                                seed={serverId ?? 'server'}
                                variant="server"
                                className="relative box-content size-14 rounded-2xl border-4 border-surface"
                            />
                        )}
                        <h2
                            id={titleId}
                            className="mt-9 min-w-0 truncate text-[17px] font-semibold text-strong"
                        >
                            {title}
                        </h2>
                    </div>
                </>
            )}
        >
            {serverId && (
                <ServerInviteTabs key={serverId} serverId={serverId} />
            )}
        </Modal>
    );
}
