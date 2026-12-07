export function isSearchShortcut(event: {
    key: string;
    ctrlKey: boolean;
    metaKey: boolean;
}): boolean {
    return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
}
