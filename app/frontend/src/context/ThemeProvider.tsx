import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext } from '@/context/theme-context';
import {
    parseThemePreference,
    resolveTheme,
    THEME_STORAGE_KEY,
} from '@/lib/theme';
import type { ThemePreference } from '@/lib/theme';

function readPreference(): ThemePreference {
    try {
        return parseThemePreference(
            window.localStorage.getItem(THEME_STORAGE_KEY)
        );
    } catch {
        return 'system';
    }
}

function systemPrefersDark() {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
    );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [preference, setPreferenceState] =
        useState<ThemePreference>(readPreference);
    const [prefersDark, setPrefersDark] = useState(systemPrefersDark);
    const resolvedTheme = resolveTheme(preference, prefersDark);

    useEffect(() => {
        if (preference !== 'system' || typeof window.matchMedia !== 'function')
            return;
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const update = () => setPrefersDark(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, [preference]);

    useEffect(() => {
        document.documentElement.dataset.theme = resolvedTheme;
        document.documentElement.style.colorScheme = resolvedTheme;
    }, [resolvedTheme]);

    function setPreference(value: ThemePreference) {
        setPreferenceState(value);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, value);
        } catch {
            // Storage may be unavailable in private browsing.
        }
    }

    return (
        <ThemeContext.Provider
            value={{
                preference,
                resolvedTheme,
                setPreference,
                toggleTheme: () =>
                    setPreference(resolvedTheme === 'dark' ? 'light' : 'dark'),
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}
