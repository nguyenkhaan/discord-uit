import type { components } from '@/contract/api-contract';

type Schemas = components['schemas'];

/** Bài trong danh sách công khai */
export type ForumPostSummary = Schemas['ForumPostSummaryResponse'];
export type ForumPostPage = Schemas['ForumPostPageResponse'];

/** Chi tiết bài; content là chuỗi JSON của Tiptap */
export type ForumPost = Schemas['ForumPostResponse'];

/** Bài của tôi, kèm trạng thái duyệt */
export type MyForumPost = Schemas['MyForumPostResponse'];
export type MyForumPostPage = Schemas['MyForumPostPageResponse'];

export type CreateForumPostRequest = Schemas['CreateForumPostRequest'];
export type UpdateForumPostRequest = Schemas['UpdateForumPostRequest'];

export type ForumPostStatus = NonNullable<MyForumPost['status']>;

/** NEWEST: mới đăng; ACTIVE: hoạt động gần đây; TOP: nhiều bình luận */
export type ForumPostSort = NonNullable<
    Schemas['ForumPostListRequest']['sort']
>;

/** Chủ đề và số bài đã duyệt */
export type ForumTopicCount = Schemas['ForumTopicCountResponse'];

/** Bình luận; bình luận ẩn danh chỉ có biệt danh */
export type ForumComment = Schemas['ForumCommentResponse'];
export type ForumCommentList = Schemas['ForumCommentListResponse'];
export type CreateForumCommentRequest = Schemas['CreateForumCommentRequest'];
export type UpdateForumCommentRequest = Schemas['UpdateForumCommentRequest'];

/** Bộ lọc danh sách công khai */
export interface ForumPostFilter {
    q: string;
    topics: string[];
    sort: ForumPostSort;
}
