import { Outlet } from 'react-router-dom';

import ProfileTabs from '@/features/profile/components/ProfileTabs';

export default function ProfileLayout() {
    return (
        <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <header>
                <h1 className="text-2xl font-bold text-heading sm:text-3xl">
                    Hồ sơ cá nhân
                </h1>
                <p className="mt-1 text-sm text-foreground-secondary sm:text-base">
                    Quản lý thông tin cá nhân, tài liệu và bài viết của bạn.
                </p>
            </header>

            <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
                <ProfileTabs />
                <div className="min-h-72 p-4 sm:p-6">
                    <Outlet />
                </div>
            </section>
        </div>
    );
}
