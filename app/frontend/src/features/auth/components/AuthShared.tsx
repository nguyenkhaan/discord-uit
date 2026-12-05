import { Eye, EyeOff } from 'lucide-react';
import type { ReactNode } from 'react';

import { DocumentPageThumb } from '@/components/common/DocumentPageThumb';
import { Pill } from '@/components/common/Pill';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';

type IconProps = { className?: string };

export function EyeIcon({ className }: IconProps) {
    return (
        <Eye
            size={18}
            strokeWidth={1.6}
            aria-hidden="true"
            className={className}
        />
    );
}

export function EyeOffIcon({ className }: IconProps) {
    return (
        <EyeOff
            size={18}
            strokeWidth={1.6}
            aria-hidden="true"
            className={className}
        />
    );
}

const MEMBER_HUES = [150, 265, 180] as const;

/** Cột minh hoạ của các trang xác thực (A01–A04): ảnh khuôn viên và thẻ nổi. */
function AuthShowcase() {
    return (
        <div
            aria-hidden="true"
            className="relative hidden min-h-[calc(100svh-2rem)] flex-[1.15] overflow-hidden rounded-[20px] lg:block"
        >
            <PlaceholderPic
                seed="uit-campus"
                hue={215}
                caption="Ảnh khuôn viên UIT · 4:3"
                className="absolute inset-0 rounded-[20px]"
            />
            <div className="absolute top-7 left-8 flex items-center gap-2 rounded-xl bg-surface px-3 py-2 shadow-e2">
                <svg width="32" height="32" viewBox="0 0 36 36">
                    <rect
                        width="36"
                        height="36"
                        rx="10"
                        className="fill-accent"
                    />
                    <path
                        d="M11 10v9a7 7 0 0 0 14 0v-9"
                        fill="none"
                        className="stroke-white"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <circle cx="25" cy="10" r="2.6" className="fill-white" />
                </svg>
                <b className="text-lg tracking-[-.02em] text-strong">
                    UIT Connect
                </b>
            </div>
            <div className="absolute top-[120px] right-10 w-[250px] overflow-hidden rounded-xl bg-surface shadow-e3">
                <PlaceholderPic
                    seed="ai-club"
                    hue={160}
                    className="h-[86px] w-full"
                />
                <div className="-mt-[22px] px-3.5 pb-3.5">
                    <PlaceholderPic
                        seed="ai-club"
                        hue={160}
                        variant="server"
                        className="relative box-content size-11 rounded-xl border-4 border-surface"
                    />
                    <p className="mt-1.5 font-semibold text-strong">
                        CLB Học thuật AI
                    </p>
                    <div className="flex items-center gap-2 text-caption text-faint">
                        <span className="inline-flex">
                            {MEMBER_HUES.map((hue, index) => (
                                <UserAvatar
                                    key={hue}
                                    name={`member-${hue}`}
                                    hue={hue}
                                    size={20}
                                    className={
                                        index > 0
                                            ? '-ml-2 shadow-[0_0_0_2px_var(--surface)]'
                                            : 'shadow-[0_0_0_2px_var(--surface)]'
                                    }
                                />
                            ))}
                        </span>
                        142 thành viên
                    </div>
                </div>
            </div>
            <div className="absolute top-[300px] left-14 flex w-[300px] items-center gap-3 rounded-xl bg-surface p-3 shadow-e3">
                <DocumentPageThumb kind="exam" className="w-16" />
                <div className="flex flex-col gap-1">
                    <Pill tone="pos" className="self-start">
                        Đã duyệt
                    </Pill>
                    <p className="text-label font-semibold text-strong">
                        Đề thi cuối kỳ IT004 – Cơ sở dữ liệu (HK2 2025)
                    </p>
                </div>
            </div>
            <div className="absolute right-8 bottom-7 left-8 flex flex-col gap-2.5 rounded-xl bg-surface px-6 py-[22px] shadow-e3">
                <h2 className="text-[26px] leading-[1.2] font-bold tracking-[-.02em] text-strong">
                    Tài liệu, thảo luận và nhóm học tập của sinh viên UIT.
                </h2>
                <p className="text-muted">
                    Thư viện đã kiểm duyệt, diễn đàn có thể đăng ẩn danh, server
                    riêng để chat và gọi video.
                </p>
            </div>
        </div>
    );
}

export function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="flex min-h-svh gap-4 bg-app p-4">
            <AuthShowcase />
            <div className="flex min-w-0 flex-1 items-center justify-center px-2 py-8">
                <div className="w-full max-w-[380px] text-base [&_input]:text-base [&_label]:text-body [&_button]:text-base">
                    {children}
                </div>
            </div>
        </main>
    );
}
