import type { LucideIcon } from 'lucide-react';

import type { components } from '@/contract/api-contract';

type Schemas = components['schemas'];

/** Dữ liệu trang chủ từ BE: server đang gọi và hoạt động gần đây */
export type HomeOverview = Schemas['HomeOverviewResponse'];
export type HomeActiveCall = Schemas['HomeActiveCallResponse'];
export type HomeActivity = Schemas['HomeActivityResponse'];
export type HomeOnlinePerson = Schemas['HomeOnlinePersonResponse'];

/** Một đoạn chữ, có thể in đậm. Dùng để ghép các câu như: "**Nguyễn Minh** đã gửi tin nhắn..." */
export type RichText = Array<{ text: string; bold?: boolean }>;

/** Bảng màu cho các ô icon nhỏ */
export type Tone = 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'teal';

/** Trạng thái tải của một khối trên trang chủ */
export interface DashboardQueryState {
    isPending: boolean;
    isError: boolean;
}

export interface QuickLink {
    id: string;
    title: string;
    description: string;
    to: string;
    icon: LucideIcon;
    tone: Tone;
    isPending?: boolean;
}

/** Thông báo đã chuyển sang dạng hiển thị */
export interface NotificationView {
    id: string;
    message: RichText;
    time: string;
    icon: LucideIcon;
    tone: Tone;
    to: string;
    unread: boolean;
}

/** Hoạt động gần đây đã chuyển sang dạng hiển thị */
export interface ActivityView {
    id: string;
    actorName: string;
    message: RichText;
    time: string;
    to: string;
}
