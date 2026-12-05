import type { LucideIcon } from 'lucide-react';
import { EllipsisVertical } from 'lucide-react';
import {
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

export interface DropdownMenuItem {
    key: string;
    label: string;
    icon?: LucideIcon;
    tone?: 'default' | 'danger';
    /** Bỏ trống khi chức năng chưa có */
    onSelect?: () => void;
}

export interface DropdownMenuProps {
    /** Nhãn của nút mở menu */
    label: string;
    items: DropdownMenuItem[];
    className?: string;
    /** Icon của nút mở menu; mặc định dấu ba chấm dọc. */
    triggerIcon?: LucideIcon;
    /** `secondary` = nút icon có viền (`.btn-icon`); mặc định nút trong suốt. */
    triggerVariant?: 'ghost' | 'secondary';
}

interface MenuPosition {
    left: number;
    top: number;
}

const VIEWPORT_GAP = 8;
const MENU_OFFSET = 4;

export function DropdownMenu({
    label,
    items,
    className,
    triggerIcon: TriggerIcon = EllipsisVertical,
    triggerVariant = 'ghost',
}: DropdownMenuProps) {
    const menuId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<MenuPosition | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

    // Render qua portal với position: fixed để không bị cắt bởi overflow-hidden / overflow-x-auto
    // và không bị đè bởi phần tử có cùng z-index phía sau trong DOM.
    useLayoutEffect(() => {
        if (!isOpen || !triggerRef.current || !menuRef.current) return;

        const trigger = triggerRef.current.getBoundingClientRect();
        const menuWidth = menuRef.current.offsetWidth;
        const menuHeight = menuRef.current.offsetHeight;
        const fitsBelow =
            trigger.bottom + menuHeight + MENU_OFFSET + VIEWPORT_GAP <=
            window.innerHeight;
        const maxLeft = Math.max(
            VIEWPORT_GAP,
            window.innerWidth - menuWidth - VIEWPORT_GAP
        );
        const preferredLeft = trigger.right - menuWidth;

        setPosition({
            left: Math.min(Math.max(VIEWPORT_GAP, preferredLeft), maxLeft),
            top: fitsBelow
                ? trigger.bottom + MENU_OFFSET
                : Math.max(VIEWPORT_GAP, trigger.top - menuHeight - MENU_OFFSET),
        });
    }, [isOpen, items.length]);

    useEffect(() => {
        if (position) itemRefs.current[0]?.focus();
    }, [position]);

    useEffect(() => {
        if (!isOpen) return;

        function closeOnOutsideClick(event: MouseEvent) {
            const target = event.target as Node;
            if (
                containerRef.current?.contains(target) ||
                menuRef.current?.contains(target)
            ) {
                return;
            }
            setIsOpen(false);
        }
        const closeOnViewportChange = () => setIsOpen(false);

        document.addEventListener('mousedown', closeOnOutsideClick);
        window.addEventListener('scroll', closeOnViewportChange, true);
        window.addEventListener('resize', closeOnViewportChange);
        return () => {
            document.removeEventListener('mousedown', closeOnOutsideClick);
            window.removeEventListener('scroll', closeOnViewportChange, true);
            window.removeEventListener('resize', closeOnViewportChange);
        };
    }, [isOpen]);

    function close() {
        setIsOpen(false);
        setPosition(null);
        triggerRef.current?.focus();
    }

    function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const currentIndex = itemRefs.current.findIndex(
            (item) => item === document.activeElement
        );
        const focusAt = (index: number) =>
            itemRefs.current[(index + items.length) % items.length]?.focus();

        if (event.key === 'Escape') {
            event.preventDefault();
            close();
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            focusAt(currentIndex + 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            focusAt(currentIndex - 1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            focusAt(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            focusAt(items.length - 1);
        } else if (event.key === 'Tab') {
            setIsOpen(false);
            setPosition(null);
        }
    }

    function toggle() {
        setPosition(null);
        setIsOpen((open) => !open);
    }

    const menuPanel = isOpen ? (
        <div
            className={cn(
                'fixed z-60 min-w-44 rounded-lg border border-line bg-surface py-1 shadow-e2',
                !position && 'invisible'
            )}
            id={menuId}
            onKeyDown={handleMenuKeyDown}
            ref={menuRef}
            role="menu"
            style={{
                left: position?.left ?? 0,
                top: position?.top ?? 0,
            }}
        >
            {items.map((item, index) => {
                const Icon = item.icon;
                return (
                    <button
                        className={cn(
                            'flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none',
                            item.tone === 'danger'
                                ? 'text-neg hover:bg-neg-bg focus-visible:bg-neg-bg'
                                : 'text-default hover:bg-hovered focus-visible:bg-hovered'
                        )}
                        key={item.key}
                        onClick={() => {
                            close();
                            item.onSelect?.();
                        }}
                        ref={(element) => {
                            itemRefs.current[index] = element;
                        }}
                        role="menuitem"
                        tabIndex={-1}
                        type="button"
                    >
                        {Icon && (
                            <Icon
                                aria-hidden="true"
                                className="size-4 shrink-0"
                            />
                        )}
                        {item.label}
                    </button>
                );
            })}
        </div>
    ) : null;

    return (
        <div className={cn('relative', className)} ref={containerRef}>
            <Button
                aria-controls={isOpen ? menuId : undefined}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                aria-label={label}
                className="size-8 min-h-8"
                onClick={toggle}
                ref={triggerRef}
                size="icon"
                variant={triggerVariant}
            >
                <TriggerIcon aria-hidden="true" className="size-4" />
            </Button>

            {menuPanel && typeof document !== 'undefined'
                ? createPortal(menuPanel, document.body)
                : menuPanel}
        </div>
    );
}
