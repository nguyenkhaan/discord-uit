import { useCallback, useState } from 'react';

import {
    addRecentForumPost,
    parseRecentForumPosts,
    RECENT_FORUM_POSTS_KEY,
    removeRecentForumPost,
    type RecentForumPost,
} from '@/features/forum/forum-feed.utils';

function readStoredPosts(): RecentForumPost[] {
    if (typeof window === 'undefined') return [];
    try {
        return parseRecentForumPosts(
            localStorage.getItem(RECENT_FORUM_POSTS_KEY)
        );
    } catch {
        return [];
    }
}

function writeStoredPosts(posts: RecentForumPost[]) {
    try {
        if (posts.length === 0) localStorage.removeItem(RECENT_FORUM_POSTS_KEY);
        else
            localStorage.setItem(RECENT_FORUM_POSTS_KEY, JSON.stringify(posts));
    } catch {
        // Trình duyệt chặn lưu trữ thì bỏ qua lịch sử xem.
    }
}

/** Lịch sử bài đã xem gần đây (chỉ trên trình duyệt này). */
export function useRecentForumPosts() {
    const [posts, setPosts] = useState(readStoredPosts);

    const remember = useCallback((entry: RecentForumPost) => {
        const next = addRecentForumPost(readStoredPosts(), entry);
        writeStoredPosts(next);
        setPosts(next);
    }, []);

    const forget = useCallback((id: string) => {
        if (!id) return;
        const current = readStoredPosts();
        const next = removeRecentForumPost(current, id);
        if (next.length === current.length) return;
        writeStoredPosts(next);
        setPosts(next);
    }, []);

    const clear = useCallback(() => {
        writeStoredPosts([]);
        setPosts([]);
    }, []);

    return { posts, remember, forget, clear };
}
