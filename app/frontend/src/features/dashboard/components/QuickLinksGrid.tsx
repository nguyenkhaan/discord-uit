import { CloudUpload, FileText, MessageSquareText, Sparkles } from 'lucide-react';

import { useForumHighlight } from '@/features/dashboard/dashboard.hooks';
import type { QuickLink } from '@/features/dashboard/dashboard.type';
import { useMySubmissionsQuery, usePublicDocumentsQuery } from '@/features/documents/document.hooks';

import { QuickLinkCard } from './QuickLinkCard';

const LATEST_DOCUMENT_FILTER = { limit: 1 };

/** Mô tả "Tài liệu của tôi": ưu tiên số tài liệu đang chờ duyệt */
function mySubmissionsText(statuses: string[] | undefined): string {
    if (!statuses || statuses.length === 0) return 'Chia sẻ tài liệu đầu tiên của bạn';
    const pending = statuses.filter((status) => status.startsWith('PENDING')).length;
    return pending > 0 ? `${pending} tài liệu chờ duyệt` : `${statuses.length} tài liệu đã gửi`;
}

/** 4 ô truy cập nhanh: bài nổi bật, tài liệu mới, đang bàn luận, tài liệu của tôi */
export function QuickLinksGrid() {
    const topPost = useForumHighlight('TOP');
    const activePost = useForumHighlight('ACTIVE');
    const latestDocuments = usePublicDocumentsQuery(LATEST_DOCUMENT_FILTER);
    const mySubmissions = useMySubmissionsQuery();
    const latestDocument = latestDocuments.data?.[0];

    const links: QuickLink[] = [
        {
            id: 'featured',
            title: 'Bài nổi bật',
            description: topPost.data?.title ?? 'Khám phá diễn đàn',
            to: topPost.data?.id ? `/forum/${topPost.data.id}` : '/forum',
            icon: Sparkles,
            tone: 'blue',
            isPending: topPost.isPending,
        },
        {
            id: 'new-docs',
            title: 'Tài liệu mới',
            description: latestDocument?.title ?? 'Xem thư viện tài liệu',
            to: latestDocument ? `/documents/${latestDocument.slug}` : '/documents',
            icon: FileText,
            tone: 'green',
            isPending: latestDocuments.isPending,
        },
        {
            id: 'discussing',
            title: 'Đang bàn luận',
            description: activePost.data?.title ?? 'Bắt đầu một cuộc thảo luận',
            to: activePost.data?.id ? `/forum/${activePost.data.id}` : '/forum/new',
            icon: MessageSquareText,
            tone: 'orange',
            isPending: activePost.isPending,
        },
        {
            id: 'my-docs',
            title: 'Tài liệu của tôi',
            description: mySubmissionsText(mySubmissions.data?.map((item) => item.submissionStatus)),
            to: '/documents/upload',
            icon: CloudUpload,
            tone: 'purple',
            isPending: mySubmissions.isPending,
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {links.map((link) => (
                <QuickLinkCard key={link.id} {...link} />
            ))}
        </div>
    );
}
