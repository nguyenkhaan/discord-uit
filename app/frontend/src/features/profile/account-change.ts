export async function performAccountChange(
    change: () => Promise<unknown>,
    logout: () => Promise<unknown>
): Promise<{ logoutFailed: boolean }> {
    await change();
    try {
        await logout();
        return { logoutFailed: false };
    } catch {
        return { logoutFailed: true };
    }
}
