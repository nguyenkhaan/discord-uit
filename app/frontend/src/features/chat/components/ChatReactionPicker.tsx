import { SmilePlus } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/common/Button';
import { CHAT_REACTION_ICONS } from '@/features/chat/chat.reactions';
import { cn } from '@/lib/utils';

interface ChatReactionPickerProps {
    /** Icon mình đang thả */
    myIconId: string | null;
    /** Bảng icon ưu tiên mở về phía nào trước khi kẹp vào viewport */
    align: 'left' | 'right';
    disabled?: boolean;
    /** iconId null là bỏ reaction */
    onSelect: (iconId: string | null) => void;
}

interface PickerPosition {
    left: number;
    top: number;
}

const VIEWPORT_GAP = 8;
const PICKER_OFFSET = 6;

/** Nút mở hàng icon reaction cạnh bong bóng tin nhắn */
export function ChatReactionPicker({
    myIconId,
    align,
    disabled,
    onSelect,
}: ChatReactionPickerProps) {
    const panelId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<PickerPosition | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    // Đặt popup bằng portal + kẹp trong viewport để không bị cắt ở mép trái/phải khung chat
    useLayoutEffect(() => {
        if (!isOpen || !triggerRef.current || !panelRef.current) return;

        const trigger = triggerRef.current.getBoundingClientRect();
        // Kẹp trong khung chat (role="log") để không lấn sang sidebar
        const bounds = triggerRef.current
            .closest('[role="log"]')
            ?.getBoundingClientRect();
        const width = panelRef.current.offsetWidth;
        const height = panelRef.current.offsetHeight;
        const minLeft = Math.max(
            VIEWPORT_GAP,
            (bounds?.left ?? 0) + VIEWPORT_GAP
        );
        const maxLeft = Math.max(
            minLeft,
            Math.min(window.innerWidth, bounds?.right ?? window.innerWidth) -
                width -
                VIEWPORT_GAP
        );
        const preferredLeft =
            align === 'right' ? trigger.right - width : trigger.left;
        const fitsAbove = trigger.top - height - PICKER_OFFSET >= VIEWPORT_GAP;

        setPosition({
            left: Math.min(Math.max(minLeft, preferredLeft), maxLeft),
            top: fitsAbove
                ? trigger.top - height - PICKER_OFFSET
                : Math.min(
                      window.innerHeight - height - VIEWPORT_GAP,
                      trigger.bottom + PICKER_OFFSET
                  ),
        });
    }, [align, isOpen]);

    // Đóng khi bấm ra ngoài, cuộn khung chat hoặc nhấn Esc
    useEffect(() => {
        if (!isOpen) return;

        function closeOnOutsideClick(event: MouseEvent) {
            const target = event.target as Node;
            if (
                containerRef.current?.contains(target) ||
                panelRef.current?.contains(target)
            ) {
                return;
            }
            setIsOpen(false);
        }
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        }
        const closeOnViewportChange = () => setIsOpen(false);

        document.addEventListener('mousedown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        window.addEventListener('scroll', closeOnViewportChange, true);
        window.addEventListener('resize', closeOnViewportChange);
        return () => {
            document.removeEventListener('mousedown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
            window.removeEventListener('scroll', closeOnViewportChange, true);
            window.removeEventListener('resize', closeOnViewportChange);
        };
    }, [isOpen]);

    // Bấm lại icon đang thả thì bỏ reaction
    function select(iconId: string) {
        onSelect(iconId === myIconId ? null : iconId);
        setIsOpen(false);
        setPosition(null);
        triggerRef.current?.focus();
    }

    function toggle() {
        setPosition(null);
        setIsOpen((open) => !open);
    }

    const pickerPanel = isOpen ? (
        <div
            aria-label="Chọn cảm xúc"
            className={cn(
                'fixed z-60 flex gap-0.5 rounded-full border border-line bg-surface p-1 shadow-e2',
                !position && 'invisible'
            )}
            id={panelId}
            ref={panelRef}
            role="dialog"
            style={{
                left: position?.left ?? 0,
                top: position?.top ?? 0,
            }}
        >
            {CHAT_REACTION_ICONS.map((icon) => {
                const isMine = icon.iconId === myIconId;
                return (
                    <button
                        aria-label={
                            isMine ? `Bỏ ${icon.verb}` : `Thả ${icon.emoji}`
                        }
                        aria-pressed={isMine}
                        className={cn(
                            'grid size-9 cursor-pointer place-items-center rounded-full text-xl transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            isMine && 'bg-accent-soft'
                        )}
                        key={icon.iconId}
                        onClick={() => select(icon.iconId)}
                        title={icon.verb}
                        type="button"
                    >
                        {icon.emoji}
                    </button>
                );
            })}
        </div>
    ) : null;

    return (
        <div className="relative" ref={containerRef}>
            <Button
                aria-controls={isOpen ? panelId : undefined}
                aria-expanded={isOpen}
                aria-label="Thả cảm xúc"
                className={cn(
                    'size-8 min-h-8 shrink-0 cursor-pointer focus-visible:opacity-100',
                    isOpen
                        ? 'opacity-100'
                        : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
                )}
                disabled={disabled}
                onClick={toggle}
                ref={triggerRef}
                size="icon"
                title="Thả cảm xúc"
                variant="ghost"
            >
                <SmilePlus aria-hidden="true" className="size-4" />
            </Button>

            {pickerPanel && typeof document !== 'undefined'
                ? createPortal(pickerPanel, document.body)
                : pickerPanel}
        </div>
    );
}
