import type { CSSProperties } from 'react';

import { LANDING_STARS } from '@/features/landing/landing-stars';
import { cn } from '@/lib/utils';

const PLANET_SHADE = 'M-50 0 a50 50 0 0 0 100 0 a50 28 0 0 1 -100 0z';
const SPARKLE =
    'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z';
const WAVE =
    'M0 70 C180 10 360 10 540 60 C720 110 900 120 1080 70 C1230 30 1340 40 1440 60 L1440 140 L0 140Z';

/** Toạ độ `x`, `y` và kích thước theo pixel của canvas thiết kế. */
interface Placement {
    x: number;
    y: number;
    size: number;
}

function place({ x, y, size }: Placement): CSSProperties {
    return { left: x, top: y, width: size, height: size };
}

const decoClass = 'pointer-events-none absolute z-[1]';

/** Hành tinh có vệt tối và ba miệng hố (`fill` = màu thân, `shade` = màu tối). */
export function Planet({
    fill,
    shade,
    className,
    ...placement
}: Placement & { fill: string; shade: string; className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="-60 -60 120 120"
            className={cn(decoClass, className)}
            style={place(placement)}
        >
            <circle r="50" fill={fill} />
            <path d={PLANET_SHADE} fill={shade} />
            <circle cx="-16" cy="-18" r="9" fill={shade} />
            <circle cx="18" cy="-4" r="6" fill={shade} />
            <circle cx="-4" cy="10" r="4" fill={shade} />
        </svg>
    );
}

/** Hành tinh có vành đai ở khu Hỏi đáp. */
export function RingedPlanet({
    className,
    ...placement
}: Placement & { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="-60 -60 120 120"
            className={cn(decoClass, className)}
            style={place(placement)}
        >
            <ellipse
                rx="58"
                ry="14"
                fill="none"
                stroke="#F2626B"
                strokeWidth="5"
                transform="rotate(-18)"
            />
            <circle r="32" fill="#22C3A6" />
            <path
                d="M-32 0 a32 32 0 0 0 64 0 a32 18 0 0 1 -64 0z"
                fill="#179C85"
            />
            <path
                d="M-56 9 A58 14 0 0 0 56 -9"
                fill="none"
                stroke="#F2626B"
                strokeWidth="5"
                transform="rotate(-18)"
            />
        </svg>
    );
}

/** Sao chổi: đuôi mờ + đuôi đậm + đầu tròn, xoay quanh mép trái. */
export function Comet({
    x,
    y,
    length,
    color,
    angle = -35,
    className,
}: {
    x: number;
    y: number;
    length: number;
    color: string;
    angle?: number;
    className?: string;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox={`0 0 ${length} 16`}
            className={cn(decoClass, 'origin-left', className)}
            style={{
                left: x,
                top: y,
                width: length,
                height: 16,
                transform: `rotate(${angle}deg)`,
            }}
        >
            <line
                x1="8"
                y1="8"
                x2={length * 0.55}
                y2="8"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                opacity=".35"
            />
            <line
                x1={length * 0.35}
                y1="8"
                x2={length - 8}
                y2="8"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                opacity=".7"
            />
            <circle cx={length - 8} cy="8" r="6" fill={color} />
        </svg>
    );
}

export function Sparkle({
    className,
    ...placement
}: Placement & { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn(decoClass, 'fill-l-text', className)}
            style={place(placement)}
        >
            <path d={SPARKLE} />
        </svg>
    );
}

export function StarField() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 4060"
            className={cn(
                decoClass,
                'lp-fade top-0 left-0 h-[4060px] w-[1440px] fill-l-star'
            )}
        >
            {LANDING_STARS.map(([cx, cy, r, opacity], index) => {
                const twinkle = index % 3 === 0;
                return (
                    <circle
                        key={`${cx}-${cy}`}
                        cx={cx}
                        cy={cy}
                        r={r}
                        opacity={opacity}
                        className={twinkle ? 'lp-twinkle' : undefined}
                        style={
                            twinkle
                                ? {
                                      animationDelay: `${(index * 0.43) % 6}s`,
                                      animationDuration: `${3.5 + (index % 4)}s`,
                                  }
                                : undefined
                        }
                    />
                );
            })}
        </svg>
    );
}

/** Sóng chuyển nền, kéo giãn theo bề rộng trang (`fill` = màu nền phía dưới). */
export function LandingWave({
    className,
    fill,
}: {
    className?: string;
    fill: 'bg' | 'bg2';
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 140"
            preserveAspectRatio="none"
            className={cn(
                'pointer-events-none absolute left-0 h-[140px] w-full',
                className
            )}
        >
            <path
                d={WAVE}
                className={fill === 'bg' ? 'fill-l-bg' : 'fill-l-bg2'}
            />
        </svg>
    );
}

/** Hai lớp đồi ở chân trang, kéo giãn theo bề rộng trang. */
export function LandingHills() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 300"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 h-[300px] w-full"
        >
            <path
                className="fill-l-hill1"
                d="M0 170 C120 120 220 140 320 160 C420 180 520 120 640 130 C780 142 860 190 1000 170 C1120 152 1220 110 1340 130 C1400 140 1420 150 1440 150 L1440 300 L0 300Z"
            />
            <path
                className="fill-l-hill2"
                d="M0 220 C160 190 300 210 460 225 C640 242 820 200 1000 210 C1180 220 1300 236 1440 220 L1440 300 L0 300Z"
            />
        </svg>
    );
}

/**
 * Hai ngôi nhà trên đồi. Vẽ riêng trong cột 1440px để không bị kéo méo khi
 * trang rộng hơn canvas; nhà được vẽ trước lớp đồi trước (hill2) như thiết kế.
 */
export function LandingHouses() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 300"
            className="pointer-events-none absolute bottom-0 left-0 h-[300px] w-[1440px]"
        >
            <g className="fill-l-hill1">
                <rect x="150" y="96" width="70" height="80" />
                <rect x="170" y="70" width="30" height="30" />
                <rect x="1180" y="104" width="90" height="60" />
                <rect x="1205" y="84" width="40" height="22" />
            </g>
            <g className="fill-l-window">
                <rect x="162" y="110" width="10" height="12" />
                <rect
                    x="182"
                    y="110"
                    width="10"
                    height="12"
                    className="lp-window-glow"
                />
                <rect x="202" y="110" width="10" height="12" />
                <rect x="162" y="134" width="10" height="12" />
                <rect x="202" y="134" width="10" height="12" />
                <rect x="1196" y="118" width="12" height="12" />
                <rect
                    x="1220"
                    y="118"
                    width="12"
                    height="12"
                    className="lp-window-glow"
                    style={{ animationDelay: '-2.3s' }}
                />
                <rect x="1244" y="118" width="12" height="12" />
            </g>
        </svg>
    );
}
