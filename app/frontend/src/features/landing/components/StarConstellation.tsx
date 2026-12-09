import { useEffect, useRef } from 'react';

interface StarNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    phase: number;
    twinkleSpeed: number;
}

const STAR_LINK_DIST = 135;
const CURSOR_LINK_DIST = 190;
const CURSOR_PULL = 0.0085;
const MAX_SPEED = 0.55;

function isDarkTheme() {
    if (typeof document === 'undefined') return false;
    return document.documentElement.dataset.theme === 'dark';
}

function createStars(width: number, height: number): StarNode[] {
    const count = Math.min(88, Math.max(40, Math.floor((width * height) / 18500)));
    return Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.14 + Math.random() * 0.24;
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 1.15 + Math.random() * 1.45,
            phase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.012 + Math.random() * 0.016,
        };
    });
}

/**
 * Nền chòm sao tương tác (constellation particles): các vì sao trôi chậm,
 * tự nối đường mảnh khi lại gần nhau và tạo liên kết tập trung về con trỏ chuột.
 */
export function StarConstellation() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || typeof window === 'undefined') return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dark = isDarkTheme();
        let stars = createStars(width, height);
        let rafId = 0;

        const pointer = { x: -9999, y: -9999, active: false };

        function resize() {
            if (!canvas || !ctx) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            stars = createStars(width, height);
        }

        function drawFrame(animate: boolean) {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            const starRgb = dark ? '186, 230, 253' : '37, 99, 235';
            const linkRgb = dark ? '125, 211, 252' : '59, 130, 246';
            const cursorRgb = dark ? '56, 189, 248' : '37, 99, 235';

            // 1. Update positions with gentle drift + subtle cursor attraction
            if (animate) {
                for (let i = 0; i < stars.length; i++) {
                    const s = stars[i];
                    s.phase += s.twinkleSpeed;

                    if (pointer.active) {
                        const dx = pointer.x - s.x;
                        const dy = pointer.y - s.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq > 900 && distSq < CURSOR_LINK_DIST * CURSOR_LINK_DIST) {
                            const dist = Math.sqrt(distSq);
                            const pull = (1 - dist / CURSOR_LINK_DIST) * CURSOR_PULL;
                            s.vx += (dx / dist) * pull;
                            s.vy += (dy / dist) * pull;
                        }
                    }

                    // Gentle damping so stars never accelerate endlessly
                    const speed = Math.hypot(s.vx, s.vy);
                    if (speed > MAX_SPEED) {
                        s.vx = (s.vx / speed) * MAX_SPEED;
                        s.vy = (s.vy / speed) * MAX_SPEED;
                    } else if (speed > 0.34) {
                        s.vx *= 0.992;
                        s.vy *= 0.992;
                    }

                    s.x += s.vx;
                    s.y += s.vy;

                    // Soft wrap around viewport edges
                    if (s.x < -16) s.x = width + 16;
                    else if (s.x > width + 16) s.x = -16;
                    if (s.y < -16) s.y = height + 16;
                    else if (s.y > height + 16) s.y = -16;
                }
            }

            // 2. Draw star-to-star constellation links
            const starDistSqMax = STAR_LINK_DIST * STAR_LINK_DIST;
            ctx.lineWidth = 0.85;
            for (let i = 0; i < stars.length; i++) {
                const a = stars[i];
                for (let j = i + 1; j < stars.length; j++) {
                    const b = stars[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < starDistSqMax) {
                        const ratio = 1 - Math.sqrt(distSq) / STAR_LINK_DIST;
                        const alpha = ratio * ratio * (dark ? 0.32 : 0.22);
                        ctx.strokeStyle = `rgba(${linkRgb}, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // 3. Draw cursor-focused links & subtle halo
            const cursorDistSqMax = CURSOR_LINK_DIST * CURSOR_LINK_DIST;
            if (pointer.active) {
                const halo = ctx.createRadialGradient(
                    pointer.x,
                    pointer.y,
                    0,
                    pointer.x,
                    pointer.y,
                    CURSOR_LINK_DIST * 0.7
                );
                halo.addColorStop(
                    0,
                    `rgba(${cursorRgb}, ${dark ? 0.14 : 0.08})`
                );
                halo.addColorStop(1, `rgba(${cursorRgb}, 0)`);
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(pointer.x, pointer.y, CURSOR_LINK_DIST * 0.7, 0, Math.PI * 2);
                ctx.fill();

                ctx.lineWidth = 1.1;
                for (let i = 0; i < stars.length; i++) {
                    const s = stars[i];
                    const dx = pointer.x - s.x;
                    const dy = pointer.y - s.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < cursorDistSqMax) {
                        const ratio = 1 - Math.sqrt(distSq) / CURSOR_LINK_DIST;
                        const alpha = ratio * (dark ? 0.58 : 0.42);
                        ctx.strokeStyle = `rgba(${cursorRgb}, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(s.x, s.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.stroke();
                    }
                }
            }

            // 4. Draw stars with soft twinkle & cursor proximity highlight
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                const twinkle = 0.65 + 0.35 * Math.sin(s.phase);
                let boost = 0;
                if (pointer.active) {
                    const dist = Math.hypot(pointer.x - s.x, pointer.y - s.y);
                    if (dist < CURSOR_LINK_DIST) {
                        boost = (1 - dist / CURSOR_LINK_DIST) * 0.55;
                    }
                }
                const alpha = Math.min(1, (dark ? 0.7 : 0.5) * twinkle + boost);
                const r = s.radius + boost * 1.1;

                ctx.fillStyle = `rgba(${starRgb}, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function tick() {
            if (!document.hidden) {
                drawFrame(true);
            }
            rafId = window.requestAnimationFrame(tick);
        }

        function onMouseMove(event: MouseEvent) {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            pointer.active = true;
        }

        function onMouseLeave() {
            pointer.active = false;
        }

        const themeObserver = new MutationObserver(() => {
            dark = isDarkTheme();
            if (reducedMotion) drawFrame(false);
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        });

        resize();
        if (reducedMotion) {
            drawFrame(false);
        } else {
            rafId = window.requestAnimationFrame(tick);
            window.addEventListener('mousemove', onMouseMove, { passive: true });
            document.addEventListener('mouseleave', onMouseLeave);
        }
        window.addEventListener('resize', resize, { passive: true });

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            themeObserver.disconnect();
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseleave', onMouseLeave);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[1]"
        />
    );
}
