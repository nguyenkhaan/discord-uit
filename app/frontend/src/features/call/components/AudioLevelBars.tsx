import type { Participant } from 'livekit-client';

import {
    SPEAKING_THRESHOLD,
    useAudioLevel,
} from '@/features/call/hooks/useAudioLevel';
import { useParticipantMedia } from '@/features/call/hooks/useParticipantMedia';
import { cn } from '@/lib/utils';

// Thanh giữa cao nhất, hai bên thấp dần cho giống dạng sóng.
const BAR_WEIGHTS = [0.5, 0.8, 1, 0.8, 0.5];
const MIN_BAR_PERCENT = 18;

interface AudioLevelBarsProps {
    level: number;
    className?: string;
}

export function AudioLevelBars({
    level,
    className = 'h-3',
}: AudioLevelBarsProps) {
    const speaking = level >= SPEAKING_THRESHOLD;
    return (
        <span
            aria-hidden="true"
            className={cn(
                'flex items-center gap-[2px]',
                speaking ? 'text-pos' : 'text-stage-ink/60',
                className
            )}
        >
            {BAR_WEIGHTS.map((weight, index) => (
                <span
                    className="w-[3px] rounded-full bg-current transition-[height] duration-75 ease-out"
                    key={index}
                    style={{
                        height: `${Math.max(MIN_BAR_PERCENT, Math.round(level * weight * 100))}%`,
                    }}
                />
            ))}
        </span>
    );
}

/** Sóng mic theo microphone đang publish của một participant. */
export function ParticipantMicLevel({
    participant,
    className,
}: {
    participant: Participant;
    className?: string;
}) {
    const media = useParticipantMedia(participant);
    const level = useAudioLevel(
        media.microphoneTrack?.mediaStreamTrack,
        media.isMicrophoneEnabled
    );
    return <AudioLevelBars className={className} level={level} />;
}
