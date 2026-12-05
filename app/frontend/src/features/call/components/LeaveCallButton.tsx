import { LogOut, PhoneOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface LeaveCallButtonProps {
    isCoordinator: boolean;
    disabled: boolean;
    canEnd: boolean;
    onLeave: () => void;
    onEnd: () => void;
}

/**
 * Người tham gia: bấm là rời cuộc gọi.
 * Người điều phối: bấm mở menu "Rời cuộc gọi" / "Kết thúc cho mọi người".
 */
export function LeaveCallButton({
    isCoordinator,
    disabled,
    canEnd,
    onLeave,
    onEnd,
}: LeaveCallButtonProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const handlePointer = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node))
                setOpen(false);
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handlePointer);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handlePointer);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const handleClick = () => {
        if (isCoordinator) setOpen((current) => !current);
        else onLeave();
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                aria-expanded={isCoordinator ? open : undefined}
                aria-haspopup={isCoordinator ? 'menu' : undefined}
                aria-label="Rời cuộc gọi"
                className="grid h-11 w-16 place-items-center rounded-full bg-neg-fill text-white transition hover:bg-rose-700 disabled:opacity-50"
                disabled={disabled}
                onClick={handleClick}
                title="Rời cuộc gọi"
                type="button"
            >
                <PhoneOff className="size-5" />
            </button>

            {isCoordinator && open && (
                <div
                    className="absolute bottom-full right-0 z-20 mb-3 w-72 overflow-hidden rounded-xl border border-white/10 bg-slate-900 p-1 text-white shadow-2xl"
                    role="menu"
                >
                    <button
                        className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-white/10"
                        onClick={() => {
                            setOpen(false);
                            onLeave();
                        }}
                        role="menuitem"
                        type="button"
                    >
                        <LogOut className="mt-0.5 size-4 shrink-0 text-slate-300" />
                        <span>
                            <span className="block text-sm font-semibold">
                                Rời cuộc gọi
                            </span>
                            <span className="block text-xs text-slate-400">
                                Cuộc gọi vẫn tiếp tục với những người khác
                            </span>
                        </span>
                    </button>
                    <button
                        className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-rose-500/15 disabled:opacity-50"
                        disabled={!canEnd}
                        onClick={() => {
                            setOpen(false);
                            onEnd();
                        }}
                        role="menuitem"
                        type="button"
                    >
                        <PhoneOff className="mt-0.5 size-4 shrink-0 text-rose-400" />
                        <span>
                            <span className="block text-sm font-semibold text-rose-300">
                                Kết thúc cuộc gọi
                            </span>
                            <span className="block text-xs text-slate-400">
                                Ngắt kết nối tất cả mọi người
                            </span>
                        </span>
                    </button>
                </div>
            )}
        </div>
    );
}
