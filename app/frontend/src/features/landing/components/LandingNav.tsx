import { Link } from 'react-router-dom';
export function LandingBrand() {
    return (
        <span className="flex shrink-0 items-center gap-2.5">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
                <rect width="36" height="36" rx="10" fill="#2453D6" />
                <path
                    d="M11 10v9a7 7 0 0 0 14 0v-9"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                <circle cx="25" cy="10" r="2.6" fill="white" />
            </svg>
            <span className="whitespace-nowrap text-base font-extrabold sm:text-xl tracking-[-.02em] text-[var(--l-text)]">
                UIT Connect
            </span>
        </span>
    );
}
export function LandingNav() {
    return (
        <nav
            aria-label="Điều hướng landing"
            className="relative z-10 mx-auto flex h-[84px] max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 xl:px-12"
        >
            <a href="#top" aria-label="UIT Connect">
                <LandingBrand />
            </a>
            <div className="hidden items-center gap-9 text-[15px] font-medium text-[var(--l-muted)] lg:flex">
                <a
                    className="border-b-2 border-[#F2626B] py-1.5 text-[var(--l-text)]"
                    href="#tinh-nang"
                >
                    Tính năng
                </a>
                <a href="#thu-vien">Thư viện</a>
                <a href="#dien-dan">Diễn đàn</a>
                <a href="#server">Server</a>
                <a href="#hoi-dap">Hỏi đáp</a>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-caption font-medium sm:gap-4 sm:text-label">
                <Link
                    className="whitespace-nowrap text-[var(--l-muted)] hover:underline"
                    to="/login"
                >
                    Đăng nhập
                </Link>
                <Link
                    className="whitespace-nowrap rounded-full bg-accent px-3 py-2 text-on-accent hover:bg-accent-hover"
                    to="/register"
                >
                    Đăng ký miễn phí
                </Link>
            </div>
        </nav>
    );
}
