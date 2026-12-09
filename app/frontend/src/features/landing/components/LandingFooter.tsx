import { Link } from 'react-router-dom';

import {
    LandingHills,
    LandingHouses,
    Planet,
    Sparkle,
} from '@/features/landing/components/LandingDecor';
import { LandingBrand } from '@/features/landing/components/LandingNav';

const COLUMNS: ReadonlyArray<{
    title: string;
    links: ReadonlyArray<{ label: string; to: string }>;
}> = [
    {
        title: 'Sản phẩm',
        links: [
            { label: 'Thư viện tài liệu', to: '#thu-vien' },
            { label: 'Diễn đàn', to: '#dien-dan' },
            { label: 'Server nhóm', to: '#server' },
            { label: 'Gọi video', to: '#server' },
        ],
    },
    {
        title: 'Tài khoản',
        links: [
            { label: 'Đăng nhập', to: '/login' },
            { label: 'Đăng ký', to: '/register' },
            { label: 'Quên mật khẩu', to: '/forgot-password' },
        ],
    },
    {
        title: 'Dự án',
        links: [
            { label: 'Giới thiệu', to: '#tinh-nang' },
            { label: 'Nhóm phát triển', to: '#top' },
        ],
    },
    {
        title: 'Hỗ trợ',
        links: [
            { label: 'Hỏi đáp', to: '#hoi-dap' },
            { label: 'Quy tắc cộng đồng', to: '#hoi-dap' },
            { label: 'Báo cáo vi phạm', to: '#hoi-dap' },
        ],
    },
];

const linkClass =
    'self-start text-body text-l-muted transition-colors hover:text-l-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function LandingFooter() {
    return (
        <footer className="relative z-[2] overflow-hidden px-5 pt-12 pb-[140px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[440px] lg:overflow-visible lg:p-0">
            <LandingHills />
            <div className="relative lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-[1440px] lg:-translate-x-1/2">
                <div className="hidden lg:contents">
                    <LandingHouses />
                    <Planet
                        x={1250}
                        y={40}
                        size={80}
                        fill="#DCE6F5"
                        shade="#B9C7DD"
                        className="lp-planet [--float:10s]"
                    />
                    <Sparkle
                        x={1220}
                        y={30}
                        size={14}
                        className="lp-sparkle [--float:4.5s]"
                    />
                    <Sparkle
                        x={1330}
                        y={120}
                        size={12}
                        className="lp-sparkle [--float:5.2s]"
                    />
                </div>
                <div className="relative z-[2] grid grid-cols-2 gap-8 sm:grid-cols-4 lg:flex lg:items-start lg:gap-0 lg:px-[200px] lg:pt-20">
                    <div className="col-span-2 flex flex-col gap-3 sm:col-span-4 lg:mr-[60px] lg:w-[300px] lg:flex-none">
                        <LandingBrand size={32} />
                        <p className="text-body leading-[1.7] text-l-muted">
                            Không gian học tập chung cho sinh viên Trường Đại
                            học Công nghệ Thông tin.
                        </p>
                    </div>
                    {COLUMNS.map(({ title, links }) => (
                        <div
                            key={title}
                            className="flex flex-col gap-2.5 lg:min-w-0 lg:flex-1"
                        >
                            <span className="font-bold text-l-text">
                                {title}
                            </span>
                            {links.map(({ label, to }) =>
                                to.startsWith('#') ? (
                                    <a
                                        key={label}
                                        href={to}
                                        className={linkClass}
                                    >
                                        {label}
                                    </a>
                                ) : (
                                    <Link
                                        key={label}
                                        to={to}
                                        className={linkClass}
                                    >
                                        {label}
                                    </Link>
                                )
                            )}
                        </div>
                    ))}
                </div>
                <p className="relative z-[2] mt-16 text-center text-label text-l-copy lg:absolute lg:inset-x-0 lg:bottom-6 lg:mt-0">
                    © 2026 UIT Connect
                </p>
            </div>
        </footer>
    );
}
