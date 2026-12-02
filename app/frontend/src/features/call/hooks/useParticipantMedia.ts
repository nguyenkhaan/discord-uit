import { ParticipantEvent, Track, type Participant } from 'livekit-client';
import { useMemo, useSyncExternalStore } from 'react';

/** Immutable view of a participant's media, safe to read during render. */
export interface ParticipantMedia {
    cameraTrack: Track | undefined;
    isCameraMuted: boolean;
    isMicrophoneEnabled: boolean;
    microphoneTrack: Track | undefined;
    screenShareTrack: Track | undefined;
    screenShareAudioTrack: Track | undefined;
}

const MEDIA_EVENTS = [
    ParticipantEvent.TrackPublished,
    ParticipantEvent.TrackUnpublished,
    ParticipantEvent.TrackSubscribed,
    ParticipantEvent.TrackUnsubscribed,
    ParticipantEvent.TrackMuted,
    ParticipantEvent.TrackUnmuted,
    ParticipantEvent.LocalTrackPublished,
    ParticipantEvent.LocalTrackUnpublished,
] as const;

function readMedia(participant: Participant): ParticipantMedia {
    const camera = participant.getTrackPublication(Track.Source.Camera);
    return {
        cameraTrack: camera?.track,
        isCameraMuted: camera?.isMuted ?? true,
        isMicrophoneEnabled: participant.isMicrophoneEnabled,
        microphoneTrack: participant.getTrackPublication(
            Track.Source.Microphone
        )?.track,
        screenShareTrack: participant.getTrackPublication(
            Track.Source.ScreenShare
        )?.track,
        screenShareAudioTrack: participant.getTrackPublication(
            Track.Source.ScreenShareAudio
        )?.track,
    };
}

function isSameMedia(a: ParticipantMedia, b: ParticipantMedia): boolean {
    return (Object.keys(a) as (keyof ParticipantMedia)[]).every(
        (key) => a[key] === b[key]
    );
}

function createMediaStore(participant: Participant) {
    let snapshot = readMedia(participant);

    const refresh = () => {
        const next = readMedia(participant);
        if (isSameMedia(snapshot, next)) return false;
        snapshot = next;
        return true;
    };

    return {
        getSnapshot: () => snapshot,
        subscribe: (onChange: () => void) => {
            const handler = () => {
                if (refresh()) onChange();
            };
            MEDIA_EVENTS.forEach((event) => participant.on(event, handler));
            // Catch changes made between the first render and subscribing.
            handler();
            return () => {
                MEDIA_EVENTS.forEach((event) =>
                    participant.off(event, handler)
                );
            };
        },
    };
}

/**
 * LiveKit mutates Participant in place, so a component that reads it during
 * render is not re-rendered when a track changes (the React Compiler sees
 * the same props). Subscribe to the participant's own events instead.
 */
export function useParticipantMedia(
    participant: Participant
): ParticipantMedia {
    const store = useMemo(() => createMediaStore(participant), [participant]);
    return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
