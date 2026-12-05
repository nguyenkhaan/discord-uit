export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export const THEME_STORAGE_KEY = 'uitc-theme';

export function parseThemePreference(value: string | null): ThemePreference {
    return value === 'light' || value === 'dark' ? value : 'system';
}

export function resolveTheme(
    preference: ThemePreference,
    systemPrefersDark: boolean
): ResolvedTheme {
    return preference === 'system'
        ? systemPrefersDark
            ? 'dark'
            : 'light'
        : preference;
}
