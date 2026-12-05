import { MicOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/common/Button';
import { Tabs } from '@/components/common/Tabs';
import { UserAvatar } from '@/components/common/UserAvatar';

type CallTab = 'chat' | 'participants';
export interface CallParticipantInfo {
    id: string;
    name: string;
    microphoneOn: boolean;
    isLocal?: boolean;
}
export function CallSidePanel({
    participants,
    canForceMute,
    busy,
    onForceMute,
    chat,
}: {
    participants: CallParticipantInfo[];
    canForceMute: boolean;
    busy: boolean;
    onForceMute: (id: string) => void;
    chat: ReactNode;
}) {
    const [tab, setTab] = useState<CallTab>('chat');
    return (
        <aside
            aria-label="Chat và người tham gia"
            className="flex min-h-[360px] w-full shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-surface lg:h-full lg:w-[340px]"
        >
            <Tabs<CallTab>
                className="flex min-h-0 flex-1 flex-col [&_[role=tablist]]:px-4 [&_[role=tabpanel]]:flex [&_[role=tabpanel]]:min-h-0 [&_[role=tabpanel]]:flex-1 [&_[role=tabpanel]]:flex-col"
                label="Thông tin cuộc gọi"
                value={tab}
                onValueChange={setTab}
                items={[
                    { value: 'chat', label: 'Chat', content: chat },
                    {
                        value: 'participants',
                        label: `Người tham gia · ${participants.length}`,
                        content: (
                            <CallParticipantList
                                participants={participants}
                                canForceMute={canForceMute}
                                busy={busy}
                                onForceMute={onForceMute}
                            />
                        ),
                    },
                ]}
            />
        </aside>
    );
}

export function CallParticipantList({
    participants,
    canForceMute,
    busy,
    onForceMute,
}: {
    participants: CallParticipantInfo[];
    canForceMute: boolean;
    busy: boolean;
    onForceMute: (id: string) => void;
}) {
    return (
        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {participants.map((person) => (
                <li key={person.id} className="flex items-center gap-2.5">
                    <UserAvatar name={person.name} size={32} />
                    <span className="min-w-0 flex-1 truncate text-label text-strong">
                        {person.name}
                        {person.isLocal ? ' (Bạn)' : ''}
                        <span className="block text-caption text-faint">
                            {person.microphoneOn
                                ? 'Mic đang bật'
                                : 'Mic đang tắt'}
                        </span>
                    </span>
                    {canForceMute && !person.isLocal && person.microphoneOn && (
                        <Button
                            disabled={busy}
                            onClick={() => onForceMute(person.id)}
                            size="sm"
                            variant="secondary"
                        >
                            <MicOff aria-hidden="true" className="size-3.5" />
                            Tắt mic
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    );
}
