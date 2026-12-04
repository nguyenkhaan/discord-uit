import { FileText, LayoutDashboard, UserRound, Files } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { cn } from '@/lib/utils';

const tabs = [
    { label: 'Tổng quan', to: '/profile', icon: LayoutDashboard, end: true },
    {
        label: 'Thông tin cá nhân',
        to: '/profile/personal',
        icon: UserRound,
        end: false,
    },
    {
        label: 'Tài liệu của tôi',
        to: '/profile/documents',
        icon: Files,
        end: false,
    },
    {
        label: 'Bài viết của tôi',
        to: '/profile/posts',
        icon: FileText,
        end: false,
    },
];

export default function ProfileTabs() {
    return (
        <nav
            aria-label="Các mục hồ sơ cá nhân"
            className="flex overflow-x-auto border-b border-line-subtle px-2 sm:px-4"
        >
            {tabs.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                    className={({ isActive }) =>
                        cn(
                            'flex min-h-14 min-w-max items-center justify-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-muted transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus sm:px-5',
                            isActive && 'border-brand text-brand'
                        )
                    }
                    end={end}
                    key={to}
                    to={to}
                >
                    <Icon aria-hidden="true" className="size-4" />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );
}
