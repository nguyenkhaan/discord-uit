import { Upload, X } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
const STORAGE_KEY = 'uitc-upload-promo-dismissed';
export function UploadPromoCard() {
    const [dismissed, setDismissed] = useState(() => {
        try {
            return (
                typeof window !== 'undefined' &&
                localStorage.getItem(STORAGE_KEY) === '1'
            );
        } catch {
            return false;
        }
    });
    function dismiss() {
        setDismissed(true);
        try {
            localStorage.setItem(STORAGE_KEY, '1');
        } catch {
            /* Storage can be unavailable. */
        }
    }
    if (dismissed) return null;
    return (
        <div className="mt-auto rounded-xl bg-raised p-3.5">
            <div className="flex items-center justify-between">
                <span
                    aria-hidden="true"
                    style={{ '--h': 215 } as CSSProperties}
                    className="grid size-8 place-items-center rounded-lg bg-[hsl(var(--h)_var(--ph-s)_var(--ph-l))] text-[hsl(var(--h)_45%_var(--ph-c))]"
                >
                    <Upload size={16} strokeWidth={1.6} />
                </span>
                <button
                    type="button"
                    aria-label="Ẩn gợi ý tải lên"
                    onClick={dismiss}
                    className="text-faint hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                >
                    <X size={14} strokeWidth={1.6} aria-hidden="true" />
                </button>
            </div>
            <p className="mt-2.5 text-label text-muted">
                Có đề thi hay slide hữu ích? Chia sẻ cho các bạn khoá sau.
            </p>
            <div className="mt-2.5 flex gap-3 text-label font-semibold">
                <button
                    type="button"
                    onClick={dismiss}
                    className="text-muted hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                >
                    Để sau
                </button>
                <Link
                    to="/documents/upload"
                    className="text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                >
                    Tải lên
                </Link>
            </div>
        </div>
    );
}
