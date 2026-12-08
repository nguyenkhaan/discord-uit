import {
    ArrowLeft,
    LoaderCircle,
    Mic,
    MicOff,
    PhoneOff,
    ScreenShare,
    ScreenShareOff,
    Users,
    Video,
    VideoOff,
    X,
} from 'lucide-react';
import { Track, type Participant } from 'livekit-client';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Notice } from '@/components/common/Notice';
import { useAuth } from '@/context/useAuth';
import { CallChat } from '@/features/call/components/CallChat';
import { CallSidePanel } from '@/features/call/components/CallSidePanel';
import {
    CallLobby,
    type CallDevices,
} from '@/features/call/components/CallLobby';
import { ParticipantControls } from '@/features/call/components/ParticipantControls';
import {
    ParticipantTile,
    type TileVariant,
} from '@/features/call/components/ParticipantTile';
import { ScreenShareTile } from '@/features/call/components/ScreenShareTile';
import { useActiveCall } from '@/features/call/hooks/useActiveCall';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import { useLiveKitCall } from '@/features/call/hooks/useLiveKitCall';
import { useServer } from '@/features/server/server.hooks';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { useServerMembers } from '@/features/server/server-member.hooks';
import { ParticipantMicLevel } from '@/features/call/components/AudioLevelBars';
import { LeaveCallButton } from '@/features/call/components/LeaveCallButton';
import { cn } from '@/lib/utils';

const CONTROL_CLASS =
    'grid size-11 place-items-center rounded-full shadow-e1 transition-[background,transform] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50';

interface StageItem {
    key: string;
    kind: 'screen' | 'camera';
    participant: Participant;
}

// GetDisplayMedia is missing on most mobile browsers.
const SUPPORTS_SCREEN_SHARE =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getDisplayMedia);

export default function CallRoomPage() {
    const { serverId = '' } = useParams<{ serverId: string }>();
    const navigate = useNavigate();
    const serverQuery = useServer(serverId);
    const membersQuery = useServerMembers(serverId);
    const { user } = useAuth();
    // Pre-join screen state: nothing connects to LiveKit until "joined".
    const [joined, setJoined] = useState(false);
    const [devices, setDevices] = useState<CallDevices>({
        microphone: null,
        speaker: null,
        camera: null,
    });
    const [microphonePref, setMicrophonePref] = useState(true);
    const [cameraPref, setCameraPref] = useState(true);
    const [pinnedKey, setPinnedKey] = useState<string | null>(null);
    const call = useLiveKitCall(serverId, {
        enabled: joined,
        microphone: microphonePref,
        camera: cameraPref,
        microphoneDeviceId: devices.microphone,
        cameraDeviceId: devices.camera,
        speakerDeviceId: devices.speaker,
    });
    const activeCallQuery = useActiveCall(serverId, joined ? 15000 : 5000);

    // Coordinator comes from the server, never from sessionStorage.
    const coordinatorUserId =
        call.coordinatorUserId ??
        activeCallQuery.data?.coordinatorUserId ??
        null;
    const isCoordinator = Boolean(user?.id) && coordinatorUserId === user?.id;
    const localIdentity = call.room?.localParticipant.identity;
    const coordinatorPresent =
        coordinatorUserId !== null &&
        call.participants.some(
            (participant) => participant.identity === coordinatorUserId
        );
    const canControl =
        isCoordinator && coordinatorPresent && call.status === 'connected';

    const leaveCall = call.leave;
    const endCall = call.end;
    const memberNames = useMemo(() => {
        const names = new Map<string, string>();
        membersQuery.data?.forEach((member) => {
            if (member.userId && member.fullName) {
                names.set(member.userId, member.fullName);
            }
        });
        return names;
    }, [membersQuery.data]);
    const memberAvatars = useMemo(() => {
        const avatars = new Map<string, string>();
        membersQuery.data?.forEach((member) => {
            if (member.userId && member.avatarUrl) {
                avatars.set(member.userId, member.avatarUrl);
            }
        });
        return avatars;
    }, [membersQuery.data]);
    const [actionError, setActionError] = useState<string | null>(null);

    const getName = useCallback(
        (participant: Participant) =>
            memberNames.get(participant.identity) ||
            participant.name ||
            `Thành viên ${participant.identity.slice(0, 8)}`,
        [memberNames]
    );
    const getAvatar = useCallback(
        (participant: Participant) =>
            memberAvatars.get(participant.identity) ??
            (participant.identity === user?.id ? user.avatarUrl : undefined),
        [memberAvatars, user]
    );
    const coordinatorName =
        (coordinatorUserId && memberNames.get(coordinatorUserId)) ||
        activeCallQuery.data?.coordinatorFullName ||
        'Người điều phối';

    // Every screen share and every camera is an item that can be pinned.
    const stageItems = useMemo(() => {
        const items: StageItem[] = [];
        for (const participant of call.participants) {
            if (
                participant.getTrackPublication(Track.Source.ScreenShare)?.track
            ) {
                items.push({
                    key: `screen:${participant.identity}`,
                    kind: 'screen',
                    participant,
                });
            }
        }
        for (const participant of call.participants) {
            items.push({
                key: `camera:${participant.identity}`,
                kind: 'camera',
                participant,
            });
        }
        return items;
    }, [call.participants]);
    const screenItem =
        stageItems.find((item) => item.kind === 'screen') ?? null;
    const stageItem =
        stageItems.find((item) => item.key === pinnedKey) ?? screenItem;
    const stripItems = stageItem
        ? stageItems.filter((item) => item.key !== stageItem.key)
        : [];
    const cameraItems = stageItems.filter((item) => item.kind === 'camera');
    const sharerIdentity = screenItem?.participant.identity ?? null;
    const someoneElseSharing =
        sharerIdentity !== null && sharerIdentity !== localIdentity;

    const togglePin = useCallback((key: string) => {
        setPinnedKey((current) => (current === key ? null : key));
    }, []);

    /**
     * The call lives in its own tab (opened from the server page), so close
     * it when done. Browsers refuse to close tabs the user opened manually,
     * in that case fall back to the server page.
     */
    const closeCallTab = useCallback(() => {
        window.close();
        window.setTimeout(() => {
            navigate(`/servers/${serverId}`, { replace: true });
        }, 300);
    }, [navigate, serverId]);

    const handleLeave = useCallback(async () => {
        setActionError(null);
        try {
            await leaveCall();
            closeCallTab();
        } catch {
            setActionError('Không thể rời cuộc gọi. Vui lòng thử lại.');
        }
    }, [leaveCall, closeCallTab]);

    const handleEnd = useCallback(async () => {
        setActionError(null);
        try {
            await endCall();
            closeCallTab();
        } catch {
            setActionError(
                'Không thể kết thúc cuộc gọi. Có thể bạn không phải người điều phối.'
            );
        }
    }, [endCall, closeCallTab]);

    const renderItem = (item: StageItem, variant: TileVariant) => {
        const { participant } = item;
        const isLocal = participant.identity === localIdentity;
        const showControls = isCoordinator && !isLocal;
        const controlsDisabled = !canControl || call.isControlBusy;
        const isSharing = participant.identity === sharerIdentity;
        const stopShare =
            showControls && isSharing
                ? () => void call.forceStopScreenShare(participant.identity)
                : undefined;

        if (item.kind === 'screen') {
            return (
                <ScreenShareTile
                    actions={
                        stopShare && (
                            <ParticipantControls
                                disabled={controlsDisabled}
                                onForceStopScreenShare={stopShare}
                            />
                        )
                    }
                    displayName={getName(participant)}
                    isLocal={isLocal}
                    isPinned={pinnedKey === item.key}
                    key={item.key}
                    onTogglePin={() => togglePin(item.key)}
                    participant={participant}
                    variant={variant}
                />
            );
        }

        const mute =
            showControls && participant.isMicrophoneEnabled
                ? () => void call.forceMute(participant.identity)
                : undefined;

        return (
            <ParticipantTile
                actions={
                    (mute || stopShare) && (
                        <ParticipantControls
                            disabled={controlsDisabled}
                            onForceMute={mute}
                            onForceStopScreenShare={stopShare}
                        />
                    )
                }
                avatarUrl={getAvatar(participant)}
                displayName={getName(participant)}
                isCoordinator={participant.identity === coordinatorUserId}
                isLocal={isLocal}
                isPinned={pinnedKey === item.key}
                isSharingScreen={isSharing}
                key={item.key}
                onTogglePin={() => togglePin(item.key)}
                participant={participant}
                variant={variant}
            />
        );
    };

    const title = serverQuery.data?.name || 'Cuộc gọi trong Server';
    const duration = useCallDuration(activeCallQuery.data?.startedAt);
    const isConnected =
        call.status === 'connected' || call.status === 'reconnecting';

    if (!joined) {
        return (
            <CallLobby
                serverId={serverId}
                devices={devices}
                onDevicesChange={setDevices}
                activeCall={activeCallQuery.data}
                camera={cameraPref}
                isLoadingActiveCall={activeCallQuery.isLoading}
                microphone={microphonePref}
                onCameraChange={setCameraPref}
                onJoin={() => setJoined(true)}
                onMicrophoneChange={setMicrophonePref}
                serverImageUrl={serverQuery.data?.groupImageUrl}
                serverName={title}
                userAvatarUrl={user?.avatarUrl}
                userName={user?.fullName || 'Bạn'}
            />
        );
    }

    return (
        <main className="theme-dark flex h-dvh w-full flex-col overflow-hidden bg-app text-default">
            <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
                <button
                    aria-label="Quay lại server"
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                    onClick={() =>
                        void (call.room ? handleLeave() : closeCallTab())
                    }
                    type="button"
                >
                    <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.6} />
                </button>
                {serverQuery.data?.groupImageUrl ? (
                    <ServerAvatar
                        imageUrl={serverQuery.data.groupImageUrl}
                        name={title}
                        className="size-8 rounded-[9px]"
                    />
                ) : (
                    <PlaceholderPic
                        seed={serverId}
                        variant="server"
                        className="size-8 rounded-[9px]"
                    />
                )}
                <h1 className="min-w-0 truncate font-semibold text-strong">
                    {title}
                </h1>
                {call.status === 'connected' ? (
                    <span className="inline-flex h-5 shrink-0 items-center rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white">
                        LIVE{duration && ` · ${duration}`}
                    </span>
                ) : (
                    <span className="flex shrink-0 items-center gap-1.5 text-caption text-muted">
                        <span
                            aria-hidden="true"
                            className={cn(
                                'size-2 rounded-full',
                                call.status === 'reconnecting'
                                    ? 'bg-warn'
                                    : call.status === 'error'
                                      ? 'bg-neg'
                                      : 'bg-faint'
                            )}
                        />
                        {call.status === 'connecting' && 'Đang kết nối…'}
                        {call.status === 'reconnecting' && 'Đang kết nối lại…'}
                        {call.status === 'disconnected' && 'Đã ngắt kết nối'}
                        {call.status === 'error' && 'Không thể kết nối'}
                    </span>
                )}
                {screenItem && (
                    <span className="hidden min-w-0 truncate text-caption text-muted md:inline">
                        {someoneElseSharing
                            ? `${getName(screenItem.participant)} đang chia sẻ màn hình`
                            : 'Bạn đang chia sẻ màn hình'}
                    </span>
                )}
                <span className="ml-auto hidden sm:inline-flex">
                    {call.participants.slice(0, 4).map((participant, index) => (
                        <UserAvatar
                            key={participant.identity}
                            name={getName(participant)}
                            src={getAvatar(participant)}
                            size={26}
                            className={cn(
                                'shadow-[0_0_0_2px_var(--surface)]',
                                index > 0 && '-ml-2'
                            )}
                        />
                    ))}
                </span>
                <span className="ml-auto inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-control px-2.5 text-caption font-medium text-default sm:ml-0">
                    <Users aria-hidden="true" size={14} strokeWidth={1.6} />
                    <span className="sr-only">Người tham gia: </span>
                    {call.participants.length}
                </span>
            </header>

            <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row">
                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <section className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
                        {call.status === 'connecting' && (
                            <div className="flex flex-col items-center gap-4 text-muted">
                                <LoaderCircle className="size-10 animate-spin text-accent-ink" />
                                <p>Đang kết nối tới phòng gọi...</p>
                            </div>
                        )}

                        {call.status === 'error' && (
                            <div className="max-w-lg rounded-2xl border border-neg/30 bg-neg-bg p-6 text-center">
                                <Video className="mx-auto mb-3 size-9 text-neg" />
                                <h2 className="text-lg font-bold">
                                    Không thể vào cuộc gọi
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-default">
                                    {call.error || 'Đã xảy ra lỗi khi kết nối.'}
                                </p>
                                <div className="mt-5 flex justify-center gap-3">
                                    <Button
                                        onClick={() => setJoined(false)}
                                        size="md"
                                        variant="secondary"
                                    >
                                        Thử lại
                                    </Button>
                                    <Button
                                        onClick={closeCallTab}
                                        size="md"
                                        variant="secondary"
                                    >
                                        Đóng
                                    </Button>
                                </div>
                            </div>
                        )}

                        {call.status === 'disconnected' && (
                            <div className="max-w-lg rounded-2xl border border-line bg-raised p-6 text-center">
                                <PhoneOff className="mx-auto mb-3 size-9 text-muted" />
                                <h2 className="text-lg font-bold">
                                    {call.endedByCoordinator
                                        ? 'Cuộc gọi đã kết thúc'
                                        : 'Bạn đã rời cuộc gọi'}
                                </h2>
                                <p className="mt-2 text-sm text-muted">
                                    {call.notice ||
                                        'Cuộc gọi đã kết thúc hoặc kết nối bị ngắt.'}
                                </p>
                                <div className="mt-5 flex justify-center gap-3">
                                    <Button
                                        onClick={() => setJoined(false)}
                                        size="md"
                                        variant="secondary"
                                    >
                                        Vào lại
                                    </Button>
                                    <Button
                                        onClick={closeCallTab}
                                        size="md"
                                        variant="secondary"
                                    >
                                        Đóng tab
                                    </Button>
                                </div>
                            </div>
                        )}

                        {isConnected && (
                            <div className="flex min-h-0 w-full flex-1 flex-col">
                                {call.status === 'reconnecting' && (
                                    <div className="mb-4 shrink-0 rounded-xl bg-warn-bg px-4 py-3 text-center text-sm text-warn">
                                        Kết nối không ổn định. Đang thử kết nối
                                        lại với LiveKit...
                                    </div>
                                )}
                                {coordinatorUserId &&
                                    !coordinatorPresent &&
                                    call.status === 'connected' && (
                                        <div className="mb-4 shrink-0 rounded-xl bg-warn-bg px-4 py-3 text-center text-sm text-warn">
                                            Người điều phối đang vắng mặt. Quyền
                                            điều khiển cuộc gọi tạm khoá cho tới
                                            khi {coordinatorName} quay lại.
                                        </div>
                                    )}

                                {stageItem ? (
                                    <div className="flex min-h-0 flex-1 flex-col gap-3">
                                        <div className="flex min-h-0 w-full flex-1 justify-center">
                                            {renderItem(stageItem, 'stage')}
                                        </div>
                                        {stripItems.length > 0 && (
                                            <div className="flex h-20 shrink-0 gap-3 overflow-x-auto overflow-y-hidden pb-1 sm:h-28">
                                                {stripItems.map((item) => (
                                                    <div
                                                        className="h-full w-44 shrink-0 sm:w-56"
                                                        key={item.key}
                                                    >
                                                        {renderItem(
                                                            item,
                                                            'strip'
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div
                                        className={`grid min-h-0 flex-1 auto-rows-fr gap-3 ${cameraItems.length <= 1 ? 'grid-cols-1' : cameraItems.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'}`}
                                    >
                                        {cameraItems.map((item) =>
                                            renderItem(item, 'grid')
                                        )}
                                    </div>
                                )}
                                {call.participants.length <= 1 && (
                                    <p className="mt-6 shrink-0 text-center text-sm text-muted">
                                        Bạn đã vào phòng. Đang chờ người khác
                                        tham gia...
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {call.notice && call.status !== 'disconnected' && (
                        <div className="mx-auto mb-3 flex w-full max-w-2xl items-center gap-3 rounded-xl bg-info-bg px-4 py-3 text-sm text-info">
                            <span className="flex-1 text-center">
                                {call.notice}
                            </span>
                            <button
                                aria-label="Đóng thông báo"
                                className="text-info/70 hover:text-info"
                                onClick={call.clearNotice}
                                type="button"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                    )}

                    {(call.error || actionError) && call.status !== 'error' && (
                        <Notice
                            tone="neg"
                            className="mx-auto mb-3 w-full max-w-2xl"
                        >
                            {actionError || call.error}
                        </Notice>
                    )}

                    <footer className="flex shrink-0 flex-col items-center gap-3 px-4 py-4">
                        <div className="flex items-center justify-center gap-3 sm:gap-4">
                            <button
                                aria-label={
                                    call.isMicrophoneEnabled
                                        ? 'Tắt microphone'
                                        : 'Bật microphone'
                                }
                                className={cn(
                                    CONTROL_CLASS,
                                    call.isMicrophoneEnabled
                                        ? 'bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                                        : 'bg-stage-ink text-stage'
                                )}
                                aria-pressed={call.isMicrophoneEnabled}
                                disabled={!isConnected || call.isBusy}
                                onClick={() => void call.toggleMicrophone()}
                                type="button"
                            >
                                {call.isMicrophoneEnabled ? (
                                    <span className="flex flex-col items-center gap-1">
                                        <Mic className="size-5" />
                                        {call.room && (
                                            <ParticipantMicLevel
                                                className="h-2"
                                                participant={
                                                    call.room.localParticipant
                                                }
                                            />
                                        )}
                                    </span>
                                ) : (
                                    <MicOff className="size-5" />
                                )}
                            </button>
                            <button
                                aria-label={
                                    call.isCameraEnabled
                                        ? 'Tắt camera'
                                        : 'Bật camera'
                                }
                                className={cn(
                                    CONTROL_CLASS,
                                    call.isCameraEnabled
                                        ? 'bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                                        : 'bg-stage-ink text-stage'
                                )}
                                aria-pressed={call.isCameraEnabled}
                                disabled={!isConnected || call.isBusy}
                                onClick={() => void call.toggleCamera()}
                                type="button"
                            >
                                {call.isCameraEnabled ? (
                                    <Video className="size-5" />
                                ) : (
                                    <VideoOff className="size-5" />
                                )}
                            </button>
                            {SUPPORTS_SCREEN_SHARE && (
                                <button
                                    aria-label={
                                        call.isScreenSharing
                                            ? 'Dừng chia sẻ màn hình'
                                            : 'Chia sẻ màn hình'
                                    }
                                    className={cn(
                                        CONTROL_CLASS,
                                        call.isScreenSharing
                                            ? 'bg-accent text-on-accent'
                                            : 'bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                                    )}
                                    aria-pressed={call.isScreenSharing}
                                    disabled={
                                        !isConnected ||
                                        call.isBusy ||
                                        call.isScreenShareBusy ||
                                        someoneElseSharing
                                    }
                                    onClick={() =>
                                        void call.toggleScreenShare()
                                    }
                                    title={
                                        someoneElseSharing && screenItem
                                            ? `${getName(screenItem.participant)} đang chia sẻ màn hình`
                                            : call.isScreenSharing
                                              ? 'Dừng chia sẻ màn hình'
                                              : 'Chia sẻ màn hình'
                                    }
                                    type="button"
                                >
                                    {call.isScreenShareBusy ? (
                                        <LoaderCircle className="size-5 animate-spin" />
                                    ) : call.isScreenSharing ? (
                                        <ScreenShareOff className="size-5" />
                                    ) : (
                                        <ScreenShare className="size-5" />
                                    )}
                                </button>
                            )}
                            <LeaveCallButton
                                canEnd={isConnected}
                                disabled={!call.room || call.isBusy}
                                isCoordinator={isCoordinator}
                                onEnd={() => void handleEnd()}
                                onLeave={() => void handleLeave()}
                            />
                        </div>
                        <div className="text-caption text-faint">
                            {isCoordinator
                                ? 'Bạn là người điều phối cuộc gọi'
                                : coordinatorPresent
                                  ? `Người điều phối: ${coordinatorName}`
                                  : 'Người điều phối đang vắng mặt'}
                            <span className="mx-2">•</span>
                            {call.participants.length} người tham gia
                        </div>
                    </footer>
                </div>
                {isConnected && (
                    <CallSidePanel
                        participants={call.participants.map((participant) => ({
                            id: participant.identity,
                            name: getName(participant),
                            avatarUrl: getAvatar(participant),
                            microphoneOn: participant.isMicrophoneEnabled,
                            isLocal: participant.identity === localIdentity,
                        }))}
                        canForceMute={canControl}
                        busy={call.isControlBusy}
                        onForceMute={(id) => void call.forceMute(id)}
                        chat={
                            <CallChat
                                serverId={serverId}
                                serverName={title}
                                members={membersQuery.data ?? []}
                                isServerOwner={
                                    serverQuery.data?.myRole === 'OWNER'
                                }
                                lockedReason={
                                    serverQuery.data?.status === 'LOCKED'
                                        ? 'Server đã bị khóa, tạm thời không thể gửi tin nhắn.'
                                        : serverQuery.data?.status === 'CLOSED'
                                          ? 'Server đã đóng, không thể gửi tin nhắn.'
                                          : undefined
                                }
                            />
                        }
                    />
                )}
            </div>
        </main>
    );
}
