import { Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Kbd } from '@/components/common/Kbd';
import { isSearchShortcut } from '@/lib/keyboard';
import { cn } from '@/lib/utils';
export function HeaderSearch({ scope = 'user' }: { scope?: 'user' | 'admin' }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const { pathname } = useLocation();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query =
        pathname === '/forum' ||
        pathname === '/documents' ||
        (scope === 'admin' && pathname === '/admin/accounts')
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
        if (scope === 'admin') {
            const term = value.trim();
            navigate(
                `/admin/accounts${term ? `?${new URLSearchParams({ q: term })}` : ''}`
            );
            return;
        }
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
            className={cn(
                'hidden h-[42px] min-w-0 flex-[0_1_520px] items-center gap-2.5 border border-control bg-app pr-2 pl-4 text-faint focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft md:flex',
                scope === 'admin'
                    ? 'max-w-[420px] rounded-lg'
                    : 'mx-auto max-w-[520px] rounded-full'
            )}
        >
            <Search aria-hidden="true" size={18} strokeWidth={1.6} />
            <input
                ref={inputRef}
                aria-label={
                    scope === 'admin'
                        ? 'Tìm người dùng, tài liệu, báo cáo'
                        : 'Tìm tài liệu, bài viết, server'
                }
                placeholder={
                    scope === 'admin'
                        ? 'Tìm người dùng, tài liệu, báo cáo…'
                        : 'Tìm tài liệu, bài viết, server…'
                }
                className="min-w-0 flex-1 bg-transparent text-body text-default outline-none placeholder:text-faint"
                value={value}
                maxLength={100}
                onChange={(event) => setValue(event.target.value)}
            />
            <Kbd>Ctrl K</Kbd>
        </form>
    );
}
