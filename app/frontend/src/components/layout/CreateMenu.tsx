import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { useDismissibleDropdown } from '@/components/common/useDismissibleDropdown';
export function CreateMenu({ onCreateServer }: { onCreateServer: () => void }) {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    useDismissibleDropdown(root, open, () => setOpen(false));
    const item =
        'block w-full px-3 py-2 text-left text-label text-default hover:bg-hovered focus-visible:bg-hovered focus-visible:outline-none';
    return (
        <div
            className="relative"
            ref={root}
            onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    setOpen(false);
                    e.currentTarget.querySelector('button')?.focus();
                }
            }}
        >
            <Button
                aria-expanded={open}
                aria-haspopup="menu"
                onClick={() => setOpen(!open)}
                shape="pill"
                className="cursor-pointer"
            >
                <Plus size={16} strokeWidth={1.6} aria-hidden="true" />
                Tạo mới
            </Button>
            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-e2"
                >
                    <Link
                        role="menuitem"
                        className={item}
                        to="/documents/upload"
                        onClick={() => setOpen(false)}
                    >
                        Tải tài liệu lên
                    </Link>
                    <Link
                        role="menuitem"
                        className={item}
                        to="/forum/new"
                        onClick={() => setOpen(false)}
                    >
                        Viết bài
                    </Link>
                    <button
                        role="menuitem"
                        type="button"
                        className={`${item} cursor-pointer`}
                        onClick={() => {
                            setOpen(false);
                            onCreateServer();
                        }}
                        
                    >
                        Tạo server
                    </button>
                </div>
            )}
        </div>
    );
}
