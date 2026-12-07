export const chatKeys = {
    all: ['chat'] as const,
    history: (serverId: string) =>
        [...chatKeys.all, 'history', serverId] as const,
    reactions: (serverId: string, messageId: string) =>
        [...chatKeys.all, 'reactions', serverId, messageId] as const,
    search: (serverId: string, query: string) =>
        [...chatKeys.all, 'search', serverId, query] as const,
    mediaSummary: (serverId: string) =>
        [...chatKeys.all, 'media-summary', serverId] as const,
    attachments: (serverId: string, kind: 'image' | 'file') =>
        [...chatKeys.all, 'attachments', serverId, kind] as const,
    links: (serverId: string) => [...chatKeys.all, 'links', serverId] as const,
};
