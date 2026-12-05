import { Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Kbd } from '@/components/common/Kbd';
import { isSearchShortcut } from '@/lib/keyboard';
export function HeaderSearch() {
    const inputRef = useRef<HTMLInputElement>(null);
    const { pathname } = useLocation();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query =
        pathname === '/forum' || pathname === '/documents'
            ? (params.get('q') ?? '')
            : '';
    const [value, setValue] = useState(query);
    const [previousQuery, setPreviousQuery] = useState(query);
    if (previousQuery !== query) {
        setPreviousQuery(query);
        setValue(query);
    }
    useEffect(() => {
        function handleKey(event: KeyboardEvent) {
            if (
                isSearchShortcut(event) &&
                inputRef.current?.offsetParent !== null
            ) {
                event.preventDefault();
                inputRef.current?.focus();
            }
        }
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);
    function submit(event: FormEvent) {
        event.preventDefault();
        const forum = pathname === '/forum' || pathname.startsWith('/forum/');
        const next = new URLSearchParams(
            (forum && pathname === '/forum') || pathname === '/documents'
                ? params
                : undefined
        );
        const term = value.trim();
        if (term) next.set('q', term);
        else next.delete('q');
        const suffix = next.toString();
        navigate(
            `${forum ? '/forum' : '/documents'}${suffix ? `?${suffix}` : ''}`
        );
    }
    return (
        <form
            role="search"
            onSubmit={submit}
            className="mx-auto hidden h-[42px] min-w-0 max-w-[520px] flex-[0_1_520px] items-center gap-2.5 rounded-full border border-control bg-app pr-2 pl-4 text-faint focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft md:flex"
        >
            <Search aria-hidden="true" size={18} strokeWidth={1.6} />
            <input
                ref={inputRef}
                aria-label="Tìm tài liệu, bài viết, server"
                placeholder="Tìm tài liệu, bài viết, server…"
                className="min-w-0 flex-1 bg-transparent text-body text-default outline-none placeholder:text-faint"
                value={value}
                maxLength={100}
                onChange={(event) => setValue(event.target.value)}
            />
            <Kbd>Ctrl K</Kbd>
        </form>
    );
}
