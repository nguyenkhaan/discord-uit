import { privateClient } from '@/api/client';
import type { HomeOverview } from '@/features/dashboard/dashboard.type';

/** GET /home/overview — server đang gọi và tin nhắn gần đây trong server của tôi */
export async function getHomeOverview(): Promise<HomeOverview> {
    const response = await privateClient.get<HomeOverview>('/home/overview');
    return response.data;
}
