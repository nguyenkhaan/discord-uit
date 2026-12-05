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
                'hidden min-w-0 items-center border border-control text-faint transition-[border-color,box-shadow] focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft md:flex',
                scope === 'admin'
                    ? 'ml-6 h-9 max-w-[420px] flex-[0_1_420px] gap-2 rounded-lg bg-surface px-2.5'
                    : 'mx-auto h-[42px] max-w-[520px] flex-[0_1_520px] gap-2.5 rounded-full bg-app pr-2 pl-4'
            )}
        >
            <Search
                aria-hidden="true"
                size={scope === 'admin' ? 16 : 18}
                strokeWidth={1.6}
            />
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
                className={cn(
                    'min-w-0 flex-1 bg-transparent text-default outline-none placeholder:text-faint',
                    scope === 'admin' ? 'text-label' : 'text-body'
                )}
                value={value}
                maxLength={100}
                onChange={(event) => setValue(event.target.value)}
            />
            <Kbd>Ctrl K</Kbd>
        </form>
    );
}
