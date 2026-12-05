import { Plus } from 'lucide-react';
import { useState } from 'react';
import { LandingIllustration } from '@/features/landing/components/LandingIllustration';
const items = [
    [
        'Ai có thể dùng UIT Connect?',
        'Sinh viên UIT đăng nhập bằng tài khoản trường. Người ngoài trường có thể tạo tài khoản cá nhân bằng email và xác thực trước khi sử dụng.',
    ],
    [
        'Tài liệu được kiểm duyệt như thế nào?',
        'Hệ thống kiểm tra tự động và gợi ý phân loại, sau đó quản trị viên duyệt trước khi công khai.',
    ],
    [
        'Đăng bài ẩn danh thì ai thấy được tên tôi?',
        'Bài viết có thể được đăng bằng một biệt danh riêng; quản trị viên có thể xem danh tính khi xử lý vi phạm.',
    ],
    [
        'Người ngoài có tìm thấy server của nhóm tôi không?',
        'Server nhóm là riêng tư; chỉ người được mời mới có thể tham gia.',
    ],
    [
        'Tôi báo cáo nội dung vi phạm ở đâu?',
        'Bạn có thể báo cáo nội dung vi phạm để quản trị viên xem xét.',
    ],
];
export function LandingFaq() {
    const [open, setOpen] = useState<number | null>(0);
    return (
        <section
            id="hoi-dap"
            className="mx-auto grid min-h-[620px] max-w-[1440px] items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:gap-[90px] xl:px-12"
        >
            <div className="hidden lg:block">
                <LandingIllustration index={4} />
            </div>
            <div>
                <p className="text-caption font-bold tracking-[.16em] text-[var(--l-eyebrow)] uppercase">
                    Hỏi đáp
                </p>
                <h2 className="mt-4 text-[clamp(2rem,4vw,42px)] leading-[1.12] font-extrabold tracking-[-.025em] text-[var(--l-text)]">
                    Câu hỏi thường gặp
                </h2>
                <p className="mt-4 text-base leading-[1.7] text-[var(--l-muted)]">
                    Những điều sinh viên hay hỏi trước khi bắt đầu.
                </p>
                <div className="mt-6">
                    {items.map(([q, a], i) => (
                        <div key={q}>
                            <button
                                type="button"
                                aria-expanded={open === i}
                                onClick={() => setOpen(open === i ? null : i)}
                                className={`flex w-full items-center justify-between gap-3 border-b border-[var(--l-line)] px-5 py-4 text-left text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-accent ${open === i ? 'rounded-[10px] border-transparent bg-accent text-on-accent' : 'text-[var(--l-text)]'}`}
                            >
                                {q}
                                {open !== i && (
                                    <Plus size={16} aria-hidden="true" />
                                )}
                            </button>
                            {open === i && (
                                <p className="my-3.5 ml-5 border-l-[3px] border-accent pl-4 text-sm leading-[1.7] text-[var(--l-muted)]">
                                    {a}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
