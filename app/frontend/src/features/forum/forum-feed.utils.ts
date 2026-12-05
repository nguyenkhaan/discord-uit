import type {
    ForumPost,
    ForumPostSort,
    ForumPostStatus,
    ForumPostStatusCount,
    ForumPostSummary,
    ForumTopicCount,
    MyForumPost,
} from '@/features/forum/forum.type';
import { normalizeForumTopic } from '@/features/forum/forum.utils';

/** Chuẩn hoá và bỏ trùng danh sách chủ đề từ URL (?topic=). */
export function parseForumTopicParams(rawTopics: readonly string[]): string[] {
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const raw of rawTopics) {
        const topic = normalizeForumTopic(raw);
        if (!topic || seen.has(topic)) continue;
        seen.add(topic);
        unique.push(topic);
    }
    return unique;
}

/**
 * Tạo danh sách chip chủ đề đã chuẩn hoá và không trùng: ưu tiên tối đa `limit`
 * chủ đề phổ biến, kèm các chủ đề đang lọc nhưng không nằm trong top phổ biến.
 */
export function buildForumTopicChips(
    popularTopics: readonly ForumTopicCount[],
    selectedTopics: readonly string[],
    limit: number
): string[] {
    const chips: string[] = [];
    const seen = new Set<string>();
    for (const item of popularTopics) {
        if (chips.length >= limit) break;
        const topic = item.topic ? normalizeForumTopic(item.topic) : null;
        if (!topic || seen.has(topic)) continue;
        seen.add(topic);
        chips.push(topic);
    }
    for (const raw of selectedTopics) {
        const topic = normalizeForumTopic(raw);
        if (!topic || seen.has(topic)) continue;
        seen.add(topic);
        chips.push(topic);
    }
    return chips;
}

/** Bật/tắt một chủ đề trong danh sách đang lọc (chuẩn hoá, không trùng). */
export function toggleForumTopic(
    selectedTopics: readonly string[],
    rawTopic: string
): string[] {
    const topic = normalizeForumTopic(rawTopic);
    const normalized = parseForumTopicParams(selectedTopics);
    if (!topic) return normalized;
    return normalized.includes(topic)
        ? normalized.filter((item) => item !== topic)
        : [...normalized, topic];
}

/** Tab của feed (U06): mới nhất, sôi nổi (nhiều bình luận), chưa có trả lời. */
export type ForumFeedTab = 'newest' | 'hot' | 'unanswered';

const FEED_TABS: readonly ForumFeedTab[] = ['newest', 'hot', 'unanswered'];

/** Đọc tab từ `?tab=`; giá trị lạ hoặc thiếu là `newest`. */
export function parseForumFeedTab(value: string | null): ForumFeedTab {
    return FEED_TABS.includes(value as ForumFeedTab)
        ? (value as ForumFeedTab)
        : 'newest';
}

/** Thứ tự gửi lên API cho từng tab. */
export function forumFeedTabSort(tab: ForumFeedTab): ForumPostSort {
    return tab === 'hot' ? 'TOP' : 'NEWEST';
}

/**
 * API chưa lọc được bài chưa có bình luận, nên tab "Chưa có trả lời" lọc trên
 * các trang đã tải.
 */
export function filterForumFeedPosts(
    posts: ForumPostSummary[],
    tab: ForumFeedTab
): ForumPostSummary[] {
    return tab === 'unanswered'
        ? posts.filter((post) => (post.commentCount ?? 0) === 0)
        : posts;
}

export type MyForumPostCounts = Record<
    Extract<ForumPostStatus, 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED'>,
    number
>;

/** Đếm bài của tôi theo trạng thái cho khối "Bài của tôi". */
export function countMyForumPosts(posts: MyForumPost[]): MyForumPostCounts {
    const counts: MyForumPostCounts = {
        APPROVED: 0,
        PENDING_REVIEW: 0,
        REJECTED: 0,
    };
    for (const post of posts) {
        if (post.status && post.status in counts) {
            counts[post.status as keyof MyForumPostCounts] += 1;
        }
    }
    return counts;
}

/** Chuyển kết quả từ GET /forum/posts/mine/status-counts thành bộ đếm khối "Bài của tôi". */
export function summarizeMyForumPostStatusCounts(
    items: readonly ForumPostStatusCount[]
): MyForumPostCounts {
    const counts: MyForumPostCounts = {
        APPROVED: 0,
        PENDING_REVIEW: 0,
        REJECTED: 0,
    };
    for (const item of items) {
        if (item.status && item.status in counts) {
            counts[item.status as keyof MyForumPostCounts] = item.count ?? 0;
        }
    }
    return counts;
}

/** Bài đã xem gần đây, lưu trong trình duyệt. */
export interface RecentForumPost {
    id: string;
    title: string;
    topic?: string;
    authorName?: string;
    anonymous: boolean;
}

export const RECENT_FORUM_POSTS_KEY = 'uitc-forum-recent';
export const MAX_RECENT_FORUM_POSTS = 4;

function isRecentForumPost(value: unknown): value is RecentForumPost {
    if (typeof value !== 'object' || value === null) return false;
    const entry = value as Record<string, unknown>;
    return (
        typeof entry.id === 'string' &&
        typeof entry.title === 'string' &&
        typeof entry.anonymous === 'boolean'
    );
}

/** Đọc danh sách đã lưu; dữ liệu hỏng thì coi như rỗng. */
export function parseRecentForumPosts(raw: string | null): RecentForumPost[] {
    if (!raw) return [];
    try {
        const value: unknown = JSON.parse(raw);
        return Array.isArray(value)
            ? value.filter(isRecentForumPost).slice(0, MAX_RECENT_FORUM_POSTS)
            : [];
    } catch {
        return [];
    }
}

/** Đưa bài vừa xem lên đầu, bỏ bản trùng và giữ tối đa `MAX_RECENT_FORUM_POSTS`. */
export function addRecentForumPost(
    list: RecentForumPost[],
    entry: RecentForumPost
): RecentForumPost[] {
    return [entry, ...list.filter((item) => item.id !== entry.id)].slice(
        0,
        MAX_RECENT_FORUM_POSTS
    );
}

/** Xoá một bài khỏi lịch sử xem gần đây (khi bài bị xoá hoặc không còn quyền xem). */
export function removeRecentForumPost(
    list: RecentForumPost[],
    id: string
): RecentForumPost[] {
    return list.filter((item) => item.id !== id);
}

/**
 * Rút gọn chi tiết bài thành mục lịch sử. Chỉ lưu bài đã duyệt; bài ẩn danh
 * chỉ có biệt danh nên không lộ danh tính.
 */
export function toRecentForumPost(post: ForumPost): RecentForumPost | null {
    if (!post.id || !post.title) return null;
    if (post.status && post.status !== 'APPROVED') return null;
    return {
        id: post.id,
        title: post.title,
        topic: post.topics?.[0],
        authorName: post.authorName,
        anonymous: Boolean(post.anonymous),
    };
}
