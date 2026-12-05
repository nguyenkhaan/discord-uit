import { Link2, UserPlus } from 'lucide-react';
import { useState } from 'react';

import { Modal } from '@/components/common/Modal';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Tabs } from '@/components/common/Tabs';
import { DirectInviteForm } from '@/features/server/components/DirectInviteForm';
import { InviteLinkTab } from '@/features/server/components/InviteLinkTab';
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
                    icon: UserPlus,
                    content: <DirectInviteForm serverId={serverId} />,
                },
                {
                    value: 'link',
                    label: 'Link mời',
                    icon: Link2,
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
    return (
        <Modal
            isOpen={Boolean(serverId)}
            onClose={onClose}
            size="lg"
            title={`Mời vào ${server?.name || 'server'}`}
        >
            {serverId && (
                <>
                    <div className="relative mb-4">
                        <PlaceholderPic
                            seed={serverId}
                            className="h-[110px] w-full rounded-xl"
                        />
                        <PlaceholderPic
                            seed={serverId}
                            variant="server"
                            className="relative -mt-7 ml-4 size-14 rounded-2xl border-[3px] border-surface"
                        />
                    </div>
                    <ServerInviteTabs key={serverId} serverId={serverId} />
                </>
            )}
        </Modal>
    );
}
