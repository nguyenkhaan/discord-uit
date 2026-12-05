export const LEGACY_REDIRECTS: Readonly<Record<string, string>> = {
    '/change-password': '/settings',
    '/change-email': '/settings',
};
export function resolveGuestRedirect(isAuthenticated: boolean): string | null {
    return isAuthenticated ? '/home' : null;
}
