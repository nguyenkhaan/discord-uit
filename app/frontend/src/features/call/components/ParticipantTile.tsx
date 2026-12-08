import { Crown, Mic, MicOff, Pin, PinOff, ScreenShare } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Participant } from 'livekit-client';

import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useParticipantMedia } from '@/features/call/hooks/useParticipantMedia';
import { AudioLevelBars } from '@/features/call/components/AudioLevelBars';
import {
    SPEAKING_THRESHOLD,
    useAudioLevel,
} from '@/features/call/hooks/useAudioLevel';
import { cn } from '@/lib/utils';

export type TileVariant = 'grid' | 'stage' | 'strip';

const TILE_SIZE_CLASS: Record<TileVariant, string> = {
    grid: 'h-full min-h-0 aspect-auto',
    stage: 'h-full min-h-0 aspect-auto',
    strip: 'h-full',
};

interface ParticipantTileProps {
    participant: Participant;
    isLocal: boolean;
    displayName?: string;
    avatarUrl?: string | null;
    variant?: TileVariant;
    isPinned?: boolean;
    onTogglePin?: () => void;
    isCoordinator?: boolean;
    isSharingScreen?: boolean;
    /** Coordinator-only controls rendered in the top-right corner. */
    actions?: ReactNode;
}

function getDisplayName(participant: Participant, isLocal: boolean): string {
    if (isLocal) return 'Bạn';
    return participant.name?.trim() || participant.identity;
}

export function TilePinButton({
    isPinned,
    onClick,
}: {
    isPinned: boolean;
    onClick: () => void;
}) {
    const label = isPinned ? 'Bỏ ghim' : 'Ghim lên màn hình chính';
    return (
        <button
            aria-label={label}
            className="grid size-8 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            onClick={onClick}
            title={label}
            type="button"
        >
            {isPinned ? (
                <PinOff className="size-4" />
            ) : (
                <Pin className="size-4" />
            )}
        </button>
    );
}

export function ParticipantTile({
    participant,
    isLocal,
    displayName,
    avatarUrl,
    variant = 'grid',
    isPinned = false,
    onTogglePin,
    isCoordinator = false,
    isSharingScreen = false,
    actions,
}: ParticipantTileProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    const name = displayName || getDisplayName(participant, isLocal);
    const compact = variant === 'strip';

    const media = useParticipantMedia(participant);
    const videoTrack = media.cameraTrack;
    // A muted camera stays published, so check isMuted too.
    const hasVideo = Boolean(videoTrack) && !media.isCameraMuted;
    const audioTrack = isLocal ? undefined : media.microphoneTrack;
    const micIsEnabled = media.isMicrophoneEnabled;
    const micLevel = useAudioLevel(
        media.microphoneTrack?.mediaStreamTrack,
        micIsEnabled
    );
    const isSpeaking = micIsEnabled && micLevel >= SPEAKING_THRESHOLD;

    useEffect(() => {
        const element = videoRef.current;
        if (!videoTrack || !hasVideo || !element) return;

        videoTrack.attach(element);
        return () => {
            videoTrack.detach(element);
        };
    }, [videoTrack, hasVideo]);

    useEffect(() => {
        const element = audioRef.current;
        if (!audioTrack || !element) return;

        audioTrack.attach(element);
        return () => {
            audioTrack.detach(element);
        };
    }, [audioTrack]);

    return (
        <article
            className={cn(
                'relative flex aspect-video w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl bg-tile shadow-e1',
                isSpeaking
                    ? 'shadow-[0_0_0_3px_var(--accent)]'
                    : isSharingScreen && 'ring-2 ring-accent/50',
                TILE_SIZE_CLASS[variant]
            )}
        >
            {hasVideo ? (
                <video
                    autoPlay
                    className={`h-full max-h-full w-full object-cover ${isLocal ? 'scale-x-[-1]' : ''}`}
                    muted={isLocal}
                    playsInline
                    ref={videoRef}
                />
            ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                    <PlaceholderPic
                        seed={participant.identity}
                        className="absolute inset-0 h-full w-full"
                    />
                    <UserAvatar
                        name={name}
                        src={avatarUrl}
                        size={compact ? 48 : 96}
                        className="relative"
                    />
                </div>
            )}

            {!isLocal && <audio autoPlay ref={audioRef} />}

            {(onTogglePin || isCoordinator || isSharingScreen) && (
                <div className="absolute left-2 top-2 flex items-center gap-1.5">
                    {onTogglePin && (
                        <TilePinButton
                            isPinned={isPinned}
                            onClick={onTogglePin}
                        />
                    )}
                    {isCoordinator && (
                        <span
                            className="grid size-8 place-items-center rounded-full bg-warn-bg text-warn"
                            title="Người điều phối"
                        >
                            <Crown className="size-4" />
                        </span>
                    )}
                    {isSharingScreen && (
                        <span
                            className="grid size-8 place-items-center rounded-full bg-accent-soft text-accent-ink"
                            title="Đang chia sẻ màn hình"
                        >
                            <ScreenShare className="size-4" />
                        </span>
                    )}
                </div>
            )}

            {actions && <div className="absolute right-2 top-2">{actions}</div>}

            <div
                className={`absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/75 to-transparent text-white ${compact ? 'px-2 pb-2 pt-6' : 'px-4 pb-3 pt-8'}`}
            >
                <div
                    className={`min-w-0 truncate font-semibold ${compact ? 'text-xs' : 'text-sm'}`}
                >
                    {name}
                    {isLocal ? ' (Bạn)' : ''}
                </div>
                <div
                    aria-label={
                        micIsEnabled
                            ? 'Microphone đang bật'
                            : 'Microphone đang tắt'
                    }
                    className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-black/40 px-2.5"
                >
                    {micIsEnabled ? (
                        <>
                            <Mic className="size-4" />
                            <AudioLevelBars level={micLevel} />
                        </>
                    ) : (
                        <MicOff className="size-4 text-neg" />
                    )}
                </div>
            </div>
        </article>
    );
}
