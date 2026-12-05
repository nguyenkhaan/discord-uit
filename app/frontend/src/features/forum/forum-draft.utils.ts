import type { JSONContent } from '@tiptap/react';

export interface ForumPostDraft {
    title: string;
    content: JSONContent;
    topics: string[];
    anonymous: boolean;
    savedAt: string;
}

const DRAFT_KEY_PREFIX = 'uitc-forum-draft';

export function buildForumDraftKey(
    userId: string | undefined,
    postId?: string
): string {
    const scope = userId && userId.trim() ? userId.trim() : 'guest';
    const target = postId && postId.trim() ? postId.trim() : 'new';
    return `${DRAFT_KEY_PREFIX}:${scope}:${target}`;
}

export function hasForumContentText(node: JSONContent | undefined): boolean {
    if (!node) return false;
    if (typeof node.text === 'string' && node.text.trim().length > 0) {
        return true;
    }
    return Array.isArray(node.content)
        ? node.content.some((child) => hasForumContentText(child))
        : false;
}

export function parseForumDraft(raw: string | null): ForumPostDraft | null {
    if (!raw) return null;
    try {
        const value: unknown = JSON.parse(raw);
        if (typeof value !== 'object' || value === null) return null;
        const entry = value as Record<string, unknown>;
        if (
            typeof entry.title !== 'string' ||
            typeof entry.anonymous !== 'boolean' ||
            typeof entry.savedAt !== 'string' ||
            !Array.isArray(entry.topics) ||
            typeof entry.content !== 'object' ||
            entry.content === null
        ) {
            return null;
        }
        const topics = entry.topics.filter(
            (item): item is string => typeof item === 'string'
        );
        return {
            title: entry.title,
            content: entry.content as JSONContent,
            topics,
            anonymous: entry.anonymous,
            savedAt: entry.savedAt,
        };
    } catch {
        return null;
    }
}

export function hasMeaningfulDraft(input: {
    title: string;
    hasText: boolean;
    topics: string[];
}): boolean {
    return (
        input.title.trim().length > 0 ||
        input.hasText ||
        input.topics.length > 0
    );
}

export function readForumDraft(key: string): ForumPostDraft | null {
    if (typeof window === 'undefined') return null;
    try {
        return parseForumDraft(localStorage.getItem(key));
    } catch {
        return null;
    }
}

export function writeForumDraft(key: string, draft: ForumPostDraft): boolean {
    if (typeof window === 'undefined') return false;
    try {
        localStorage.setItem(key, JSON.stringify(draft));
        return true;
    } catch {
        return false;
    }
}

export function clearForumDraft(key: string): void {
    if (typeof window === 'undefined') return;
    try {
        localStorage.removeItem(key);
    } catch {
        // Trình duyệt chặn lưu trữ thì bỏ qua.
    }
}
