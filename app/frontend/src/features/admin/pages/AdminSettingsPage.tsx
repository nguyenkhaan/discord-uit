import { Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';

export default function AdminSettingsPage() {
    return <div className="p-4 sm:px-8 sm:pt-6"><AdminPageHeader title="Cài đặt" /><div className="flex h-[320px] flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed border-line bg-surface px-4 text-center"><Settings2 size={24} className="text-muted" /><p className="font-semibold text-strong">Chưa có cài đặt nào</p><p className="max-w-[380px] text-xs text-muted">Cấu hình hệ thống (giới hạn tải lên, thời gian giữ link mời) đang được phát triển.</p><Link to="/admin" className="mt-1.5 rounded-md border border-control px-3 py-1.5 text-xs text-default hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent">Về Tổng quan</Link></div></div>;
}
