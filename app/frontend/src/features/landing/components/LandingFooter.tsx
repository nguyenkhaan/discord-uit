import { Link } from 'react-router-dom';
import { LandingBrand } from '@/features/landing/components/LandingNav';
export function LandingFooter() {
    return (
        <footer className="relative overflow-hidden px-5 pt-20 pb-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 rounded-t-[50%] bg-[var(--l-hill1)] opacity-70"
            />
            <div className="relative mx-auto grid max-w-[1440px] gap-10 sm:grid-cols-2 lg:grid-cols-[300px_repeat(4,1fr)]">
                <div>
                    <LandingBrand />
                    <p className="mt-3 text-sm leading-[1.7] text-[var(--l-muted)]">
                        Không gian học tập chung cho sinh viên Trường Đại học
                        Công nghệ Thông tin.
                    </p>
                </div>
                <div className="flex flex-col gap-2.5 text-sm text-[var(--l-muted)]">
                    <b className="text-[var(--l-text)]">Sản phẩm</b>
                    <a href="#thu-vien">Thư viện tài liệu</a>
                    <a href="#dien-dan">Diễn đàn</a>
                    <a href="#server">Server nhóm</a>
                    <a href="#server">Gọi video</a>
                </div>
                <div className="flex flex-col gap-2.5 text-sm text-[var(--l-muted)]">
                    <b className="text-[var(--l-text)]">Tài khoản</b>
                    <Link to="/login">Đăng nhập</Link>
                    <Link to="/register">Đăng ký</Link>
                    <Link to="/forgot-password">Quên mật khẩu</Link>
                </div>
                <div className="flex flex-col gap-2.5 text-sm text-[var(--l-muted)]">
                    <b className="text-[var(--l-text)]">Dự án</b>
                    <span>Giới thiệu</span>
                    <span>Đồ án SE347</span>
                    <span>Nhóm phát triển</span>
                </div>
                <div className="flex flex-col gap-2.5 text-sm text-[var(--l-muted)]">
                    <b className="text-[var(--l-text)]">Hỗ trợ</b>
                    <a href="#hoi-dap">Hỏi đáp</a>
                    <span>Quy tắc cộng đồng</span>
                    <span>Báo cáo vi phạm</span>
                </div>
            </div>
            <p className="relative mt-28 text-center text-label text-[var(--l-copy)]">
                © 2026 UIT Connect · Đồ án môn SE347
            </p>
        </footer>
    );
}
