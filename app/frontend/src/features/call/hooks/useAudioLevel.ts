import { useEffect, useState } from 'react';

/** Mức âm lượng từ ngưỡng này trở lên được xem là đang nói. */
export const SPEAKING_THRESHOLD = 0.12;

// ~16 lần/giây là đủ mượt, tránh re-render quá nhiều khi đông người.
const SAMPLE_INTERVAL_MS = 60;
// Giọng nói bình thường có RMS khoảng 0.02–0.2, nhân lên để lấp đầy thanh đo.
const LEVEL_GAIN = 5;

type AudioContextConstructor = typeof AudioContext;

// Dùng chung một AudioContext vì trình duyệt giới hạn số context được mở.
let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Context: AudioContextConstructor | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: AudioContextConstructor })
            .webkitAudioContext;
    if (!Context) return null;
    if (!sharedContext || sharedContext.state === 'closed') {
        sharedContext = new Context();
    }
    return sharedContext;
}

/** Âm lượng 0..1 của một audio track; trả 0 khi không có track hoặc enabled = false. */
export function useAudioLevel(
    track: MediaStreamTrack | null | undefined,
    enabled = true
): number {
    const [level, setLevel] = useState(0);

    useEffect(() => {
        if (!track || !enabled || track.readyState === 'ended') return;
        const context = getAudioContext();
        if (!context) return;
        void context.resume().catch(() => undefined);

        const source = context.createMediaStreamSource(new MediaStream([track]));
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.6;
        source.connect(analyser);

        const samples = new Uint8Array(analyser.fftSize);
        let frameId = 0;
        let lastSampleAt = 0;
        let smoothed = 0;

        const tick = (now: number) => {
            frameId = requestAnimationFrame(tick);
            if (now - lastSampleAt < SAMPLE_INTERVAL_MS) return;
            lastSampleAt = now;

            analyser.getByteTimeDomainData(samples);
            let sumOfSquares = 0;
            for (const sample of samples) {
                const value = (sample - 128) / 128;
                sumOfSquares += value * value;
            }
            const rms = Math.sqrt(sumOfSquares / samples.length);
            const target = Math.min(1, rms * LEVEL_GAIN);
            // Lên nhanh, xuống từ từ để sóng không bị giật.
            smoothed = target > smoothed ? target : smoothed * 0.75 + target * 0.25;
            const rounded = Math.round(smoothed * 20) / 20;
            setLevel((previous) => (previous === rounded ? previous : rounded));
        };
        frameId = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frameId);
            source.disconnect();
            analyser.disconnect();
        };
    }, [track, enabled]);

    return track && enabled ? level : 0;
}