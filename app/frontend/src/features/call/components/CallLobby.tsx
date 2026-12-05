import {
    AlertTriangle,
    ArrowLeft,
    LoaderCircle,
    Mic,
    MicOff,
    Settings2,
    Video,
    VideoOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Notice } from '@/components/common/Notice';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { SelectBox } from '@/components/common/SelectBox';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Logo } from '@/components/Logo';
import { AudioLevelBars } from '@/features/call/components/AudioLevelBars';
import { useAudioLevel } from '@/features/call/hooks/useAudioLevel';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import type { ActiveCallResponse } from '@/features/call/call.type';
import { ServerAvatar } from '@/features/server/components/ServerAvatar';
import { cn } from '@/lib/utils';

const CONTROL_CLASS =
    'grid size-11 place-items-center rounded-full shadow-e1 transition-[background,transform] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export interface CallDevices {
    microphone: string | null;
    speaker: string | null;
    camera: string | null;
}
interface CallLobbyProps {
    serverId: string;
    serverName: string;
    serverImageUrl?: string | null;
    userName: string;
    userAvatarUrl?: string | null;
    activeCall: ActiveCallResponse | null | undefined;
    isLoadingActiveCall: boolean;
    microphone: boolean;
    camera: boolean;
    devices: CallDevices;
    onDevicesChange: (devices: CallDevices) => void;
    onMicrophoneChange: (enabled: boolean) => void;
    onCameraChange: (enabled: boolean) => void;
    onJoin: () => void;
}

function usePreviewStream(
    kind: 'audio' | 'video',
    enabled: boolean,
    deviceId: string | null
) {
    const requestKey = `${kind}:${enabled ? '1' : '0'}:${deviceId ?? ''}`;
    const [state, setState] = useState<{
        key: string;
        stream: MediaStream | null;
        error: string | null;
    }>({ key: '', stream: null, error: null });

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        let acquired: MediaStream | null = null;
        const media = navigator.mediaDevices;
        if (!media?.getUserMedia) return;
        const constraint = deviceId ? { deviceId: { exact: deviceId } } : true;
        media
            .getUserMedia(
                kind === 'video' ? { video: constraint } : { audio: constraint }
            )
            .then((result) => {
                if (cancelled) {
                    result.getTracks().forEach((track) => track.stop());
                    return;
                }
                acquired = result;
                setState({ key: requestKey, stream: result, error: null });
            })
            .catch(() => {
                if (!cancelled) {
                    setState({
                        key: requestKey,
                        stream: null,
                        error:
                            kind === 'video'
                                ? 'Không truy cập được camera. Hãy cấp quyền cho trình duyệt.'
                                : 'Không truy cập được microphone. Hãy cấp quyền cho trình duyệt.',
                    });
                }
            });
        return () => {
            cancelled = true;
            acquired?.getTracks().forEach((track) => track.stop());
        };
    }, [kind, enabled, deviceId, requestKey]);

    if (!enabled || state.key !== requestKey) {
        return { stream: null, error: null };
    }
    return { stream: state.stream, error: state.error };
}

function supportsAudioOutputSelection(): boolean {
    return (
        typeof HTMLMediaElement !== 'undefined' &&
        'setSinkId' in HTMLMediaElement.prototype
    );
}

export function CallLobby({
    serverId,
    serverName,
    serverImageUrl,
    userName,
    userAvatarUrl,
    activeCall,
    isLoadingActiveCall,
    microphone,
    camera,
    devices,
    onDevicesChange,
    onMicrophoneChange,
    onCameraChange,
    onJoin,
}: CallLobbyProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [available, setAvailable] = useState<MediaDeviceInfo[]>([]);
    const video = usePreviewStream('video', camera, devices.camera);
    const audio = usePreviewStream('audio', microphone, devices.microphone);
    const micLevel = useAudioLevel(
        audio.stream?.getAudioTracks()[0],
        microphone
    );
    useEffect(() => {
        if (videoRef.current) videoRef.current.srcObject = video.stream;
    }, [video.stream]);
    useEffect(() => {
        const media = navigator.mediaDevices;
        if (!media?.enumerateDevices) return;
        let cancelled = false;
        const refresh = () => {
            void media
                .enumerateDevices()
                .then((list) => {
                    if (!cancelled) setAvailable(list);
                })
                .catch(() => {});
        };
        refresh();
        media.addEventListener('devicechange', refresh);
        return () => {
            cancelled = true;
            media.removeEventListener('devicechange', refresh);
        };
    }, [video.stream, audio.stream]);
    const options = (kind: MediaDeviceKind) =>
        available
            .filter((device) => device.kind === kind && device.deviceId)
            .map((device, index) => ({
                value: device.deviceId,
                label: device.label || `Thiết bị ${index + 1}`,
            }));
    const elapsed = useCallDuration(activeCall?.startedAt);
    const duration = elapsed ? ` · ${elapsed}` : '';
    const count = activeCall?.participantCount ?? 0;
    const isFull = count >= (activeCall?.maxParticipants ?? 30);
    const canSelectSpeaker = supportsAudioOutputSelection();
    const error = video.error || audio.error;
    return (
        <main className="flex min-h-dvh w-full flex-col bg-app text-default">
            <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-line bg-surface px-6">
                <Link
                    className="inline-flex items-center gap-1.5 text-label text-muted hover:text-strong"
                    to={`/servers/${serverId}`}
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Quay lại server
                </Link>
                <Logo />
            </header>
            <section className="flex w-full flex-1 flex-col items-center justify-center gap-8 px-6 py-10 lg:flex-row lg:items-center">
                <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <div className="relative flex aspect-video min-h-60 w-full items-center justify-center overflow-hidden rounded-2xl bg-stage">
                        {video.stream ? (
                            <video
                                autoPlay
                                className="size-full scale-x-[-1] object-cover"
                                muted
                                playsInline
                                ref={videoRef}
                            />
                        ) : (
                            <UserAvatar
                                name={userName}
                                src={userAvatarUrl}
                                size={140}
                            />
                        )}
                        {!video.stream && (
                            <span className="absolute bottom-3.5 left-3.5 inline-flex h-5 items-center gap-1 rounded-full bg-black/60 px-2 text-caption font-semibold text-white">
                                <VideoOff
                                    aria-hidden="true"
                                    size={12}
                                    strokeWidth={1.6}
                                />
                                {camera && !video.error
                                    ? 'Đang mở camera...'
                                    : 'Camera đang tắt'}
                            </span>
                        )}
                        <span className="absolute right-3.5 bottom-3.5 text-caption text-stage-ink">
                            Bạn
                        </span>
                    </div>
                    <div className="flex justify-center gap-3">
                        <button
                            type="button"
                            aria-label={
                                microphone ? 'Tắt microphone' : 'Bật microphone'
                            }
                            aria-pressed={microphone}
                            onClick={() => onMicrophoneChange(!microphone)}
                            className={cn(
                                CONTROL_CLASS,
                                microphone
                                    ? 'bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                                    : 'bg-stage-ink text-stage'
                            )}
                        >
                            {microphone ? (
                                <span className="flex flex-col items-center">
                                    <Mic className="size-5" />
                                    <AudioLevelBars
                                        className="h-2"
                                        level={micLevel}
                                    />
                                </span>
                            ) : (
                                <MicOff className="size-5" />
                            )}
                        </button>
                        <button
                            type="button"
                            aria-label={camera ? 'Tắt camera' : 'Bật camera'}
                            aria-pressed={camera}
                            onClick={() => onCameraChange(!camera)}
                            className={cn(
                                CONTROL_CLASS,
                                camera
                                    ? 'bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                                    : 'bg-stage-ink text-stage'
                            )}
                        >
                            {camera ? (
                                <Video className="size-5" />
                            ) : (
                                <VideoOff className="size-5" />
                            )}
                        </button>
                        <button
                            type="button"
                            aria-label="Cài đặt thiết bị"
                            title="Cài đặt thiết bị"
                            onClick={() => {
                                const target =
                                    document.getElementById('call-microphone');
                                target?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center',
                                });
                                target?.focus();
                            }}
                            className={cn(
                                CONTROL_CLASS,
                                'cursor-pointer bg-stage-control text-stage-ink hover:bg-stage-control-hover'
                            )}
                        >
                            <Settings2 className="size-5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <div className="flex w-full flex-col gap-4 lg:w-[360px] lg:shrink-0">
                    <Card padding="none" className="overflow-hidden">
                        <PlaceholderPic
                            seed={serverId}
                            className="h-24 w-full"
                        />
                        <div className="relative -mt-6 px-4 pb-4">
                            {serverImageUrl ? (
                                <ServerAvatar
                                    name={serverName}
                                    imageUrl={serverImageUrl}
                                    size="md"
                                    className="relative box-content size-12 rounded-[13px] border-4 border-surface"
                                />
                            ) : (
                                <PlaceholderPic
                                    seed={serverId}
                                    variant="server"
                                    className="relative box-content size-12 rounded-[13px] border-4 border-surface"
                                />
                            )}
                            <h1 className="mt-1.5 font-bold text-strong">
                                {serverName}
                            </h1>
                            <p className="mt-1.5 flex items-center gap-2 text-caption text-faint tabular-nums">
                                {isLoadingActiveCall && (
                                    <LoaderCircle className="size-4 animate-spin" />
                                )}
                                {isLoadingActiveCall
                                    ? 'Đang kiểm tra cuộc gọi...'
                                    : `${count} người đang gọi${duration}`}
                            </p>
                            {!isLoadingActiveCall &&
                                (activeCall?.participants?.length ?? 0) > 0 && (
                                    <ul
                                        aria-label="Người đang trong cuộc gọi"
                                        className="mt-3 flex flex-wrap gap-1.5"
                                    >
                                        {activeCall!.participants
                                            .slice(0, 6)
                                            .map((participant) => {
                                                const displayName =
                                                    participant.fullName ||
                                                    'Thành viên';
                                                return (
                                                    <li
                                                        key={participant.userId}
                                                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-raised py-0.5 pr-2.5 pl-1 text-caption text-default"
                                                    >
                                                        <UserAvatar
                                                            name={displayName}
                                                            src={
                                                                participant.avatarUrl
                                                            }
                                                            size={20}
                                                        />
                                                        <span className="truncate">
                                                            {displayName}
                                                        </span>
                                                    </li>
                                                );
                                            })}
                                        {activeCall!.participants.length >
                                            6 && (
                                            <li className="inline-flex items-center rounded-full border border-line bg-raised px-2 py-0.5 text-caption text-faint tabular-nums">
                                                +
                                                {activeCall!.participants
                                                    .length - 6}
                                            </li>
                                        )}
                                    </ul>
                                )}
                        </div>
                    </Card>
                    <SelectBox
                        id="call-microphone"
                        label="Microphone"
                        options={options('audioinput')}
                        value={devices.microphone}
                        onChange={(value) =>
                            onDevicesChange({ ...devices, microphone: value })
                        }
                        placeholder="Mặc định"
                    />
                    {canSelectSpeaker && (
                        <SelectBox
                            id="call-speaker"
                            label="Loa"
                            options={options('audiooutput')}
                            value={devices.speaker}
                            onChange={(value) =>
                                onDevicesChange({ ...devices, speaker: value })
                            }
                            placeholder="Mặc định"
                        />
                    )}
                    <SelectBox
                        id="call-camera"
                        label="Camera"
                        options={options('videoinput')}
                        value={devices.camera}
                        onChange={(value) =>
                            onDevicesChange({ ...devices, camera: value })
                        }
                        placeholder="Mặc định"
                    />
                    {error && (
                        <Notice
                            tone="neg"
                            className="text-caption"
                            icon={
                                <AlertTriangle
                                    aria-hidden="true"
                                    size={16}
                                    strokeWidth={1.6}
                                    className="shrink-0"
                                />
                            }
                        >
                            {error}
                        </Notice>
                    )}
                    <Button disabled={isFull} onClick={onJoin} size="lg">
                        Tham gia cuộc gọi
                    </Button>
                    {isFull && (
                        <p role="alert" className="text-label text-neg">
                            Cuộc gọi đã đủ {activeCall?.maxParticipants ?? 30}{' '}
                            người.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
