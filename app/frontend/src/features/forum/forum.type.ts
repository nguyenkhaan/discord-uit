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
export type CreateForumPostInput = Omit<CreateForumPostRequest, 'coverMediaId'> & { coverMediaId?: string | null };
export type UpdateForumPostInput = Omit<UpdateForumPostRequest, 'coverMediaId'> & { coverMediaId?: string | null };

export type ForumPostStatus = NonNullable<MyForumPost['status']>;

/** NEWEST: mới đăng; ACTIVE: hoạt động gần đây; TOP: nhiều bình luận */
export type ForumPostSort = NonNullable<
    Schemas['ForumPostListRequest']['sort']
>;

/** Chủ đề và số bài đã duyệt */
export type ForumTopicCount = Schemas['ForumTopicCountResponse'];

/** Số like/dislike và reaction của mình; không có danh sách ai đã react */
export type ForumReactionSummary = Schemas['ForumReactionSummaryResponse'];
export type ForumReactionType = Schemas['ForumReactionRequest']['reaction'];

/** Bình luận; bình luận ẩn danh chỉ có biệt danh */
export type ForumComment = Schemas['ForumCommentResponse'];
export type ForumCommentList = Schemas['ForumCommentListResponse'];
export type CreateForumCommentRequest = Schemas['CreateForumCommentRequest'];
export type UpdateForumCommentRequest = Schemas['UpdateForumCommentRequest'];

/** Kiểm duyệt (admin); bài ẩn danh chỉ có biệt danh */
export type AdminForumPost = Schemas['AdminForumPostResponse'];
export type AdminForumPostDetail = Schemas['AdminForumPostDetailResponse'];
export type AdminForumPostPage = Schemas['AdminForumPostPageResponse'];
export type ForumPostStatusCount = Schemas['ForumPostStatusCountResponse'];
export type ForumAuthorProfile = Schemas['ForumAuthorProfileResponse'];
export type ModerateForumPostRequest = Schemas['ModerateForumPostRequest'];

/** Xem danh tính tác giả ẩn danh (admin); kết quả không lưu vào cache */
export type ForumIdentityRevealRequest = Schemas['ForumIdentityRevealRequest'];
export type ForumIdentityReveal = Schemas['ForumIdentityRevealResponse'];
export type ForumIdentityTargetType = ForumIdentityRevealRequest['targetType'];

/** Nội dung ẩn danh admin chọn để xem danh tính */
export interface ForumIdentityTarget {
    type: ForumIdentityTargetType;
    id: string;
    label: string;
}

/** Thao tác kiểm duyệt; từ chối và gỡ cần lý do */
export type ForumModerationAction = 'approve' | 'reject' | 'remove';

/** Bộ lọc bảng kiểm duyệt; page bắt đầu từ 1 */
export interface AdminForumPostFilter {
    q: string;
    status: ForumPostStatus | 'ALL';
    page: number;
}

/** Bộ lọc danh sách công khai */
export interface ForumPostFilter {
    q: string;
    topics: string[];
    sort: ForumPostSort;
    unanswered?: boolean;
}
