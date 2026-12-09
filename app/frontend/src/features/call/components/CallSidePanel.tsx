import { MicOff } from 'lucide-react';
import {
    useId,
    useRef,
    useState,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import { Button } from '@/components/common/Button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { cn } from '@/lib/utils';

type CallTab = 'chat' | 'participants';
const CALL_TABS: readonly CallTab[] = ['chat', 'participants'];
export interface CallParticipantInfo {
    id: string;
    name: string;
    avatarUrl?: string | null;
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
    const baseId = useId();
    const [tab, setTab] = useState<CallTab>('chat');
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const tabId = (value: CallTab) => `${baseId}-tab-${value}`;
    const panelId = (value: CallTab) => `${baseId}-panel-${value}`;

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const index = CALL_TABS.indexOf(tab);
        const focusAt = (next: number) => {
            const clamped = (next + CALL_TABS.length) % CALL_TABS.length;
            setTab(CALL_TABS[clamped]);
            tabRefs.current[clamped]?.focus();
        };
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            focusAt(index + 1);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            focusAt(index - 1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            focusAt(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            focusAt(CALL_TABS.length - 1);
        }
    }

    const tabs: Array<{ value: CallTab; label: string }> = [
        { value: 'chat', label: 'Chat' },
        {
            value: 'participants',
            label: `Người tham gia · ${participants.length}`,
        },
    ];

    return (
        <aside
            aria-label="Chat và người tham gia"
            className="flex h-1/2 min-h-0 w-full shrink-0 flex-col overflow-hidden rounded-xl border border-card bg-surface shadow-e1 lg:h-full lg:w-[340px]"
        >
            <div
                aria-label="Thông tin cuộc gọi"
                className="flex shrink-0 gap-5 border-b border-line px-4"
                onKeyDown={handleKeyDown}
                role="tablist"
            >
                {tabs.map((item, index) => {
                    const isActive = tab === item.value;
                    return (
                        <button
                            aria-controls={panelId(item.value)}
                            aria-selected={isActive}
                            className="-mb-px flex items-center justify-center gap-1.5 border-b-2 border-transparent py-2.5 text-label text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-accent aria-selected:font-semibold aria-selected:text-strong"
                            id={tabId(item.value)}
                            key={item.value}
                            onClick={() => setTab(item.value)}
                            ref={(element) => {
                                tabRefs.current[index] = element;
                            }}
                            role="tab"
                            tabIndex={isActive ? 0 : -1}
                            type="button"
                        >
                            {item.label}
                        </button>
                    );
                })}
            </div>

            {/* Giữ cả hai panel mount để không ngắt socket chat hay mất nháp khi đổi tab */}
            <div
                aria-labelledby={tabId('chat')}
                className={cn(
                    'flex min-h-0 flex-1 flex-col pt-4',
                    tab !== 'chat' && 'hidden'
                )}
                hidden={tab !== 'chat'}
                id={panelId('chat')}
                role="tabpanel"
                tabIndex={0}
            >
                {chat}
            </div>
            <div
                aria-labelledby={tabId('participants')}
                className={cn(
                    'flex min-h-0 flex-1 flex-col pt-4',
                    tab !== 'participants' && 'hidden'
                )}
                hidden={tab !== 'participants'}
                id={panelId('participants')}
                role="tabpanel"
                tabIndex={0}
            >
                <CallParticipantList
                    participants={participants}
                    canForceMute={canForceMute}
                    busy={busy}
                    onForceMute={onForceMute}
                />
            </div>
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
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4">
            <ul className="flex flex-col gap-3.5">
                {participants.map((person) => (
                    <li key={person.id} className="flex items-center gap-2.5">
                        <UserAvatar
                            name={person.name}
                            src={person.avatarUrl}
                            size={30}
                        />
                        <span className="min-w-0 flex-1 truncate text-caption text-default">
                            {person.name}
                            {person.isLocal ? ' (Bạn)' : ''}
                            <span className="text-faint">
                                {person.microphoneOn
                                    ? ' · mic đang bật'
                                    : ' · mic đang tắt'}
                            </span>
                        </span>
                        {canForceMute &&
                            !person.isLocal &&
                            person.microphoneOn && (
                                <Button
                                    disabled={busy}
                                    onClick={() => onForceMute(person.id)}
                                    size="sm"
                                    variant="secondary"
                                >
                                    <MicOff
                                        aria-hidden="true"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                    Tắt mic
                                </Button>
                            )}
                    </li>
                ))}
            </ul>
            {canForceMute && (
                <p className="border-t border-rule pt-3 text-caption text-faint">
                    Bạn là người điều phối nên có thể tắt mic người khác.
                </p>
            )}
        </div>
    );
}
