import { ArrowRight, Check, Shield } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LandingIllustration } from '@/features/landing/components/LandingIllustration';
export function LandingHero() {
    const [email, setEmail] = useState('');
    const navigate = useNavigate();
    function submit(event: FormEvent) {
        event.preventDefault();
        navigate(`/register?${new URLSearchParams({ email: email.trim() })}`);
    }
    return (
        <section
            id="tinh-nang"
            className="relative mx-auto grid min-h-[620px] max-w-[1440px] items-start gap-8 px-5 pt-12 pb-20 lg:grid-cols-2 lg:pt-[100px] xl:px-12"
        >
            <div className="relative z-10 flex max-w-[560px] flex-col gap-5">
                <span className="inline-flex h-8 w-fit items-center gap-2 rounded-full border border-[var(--l-line)] bg-[var(--l-surface)] px-3.5 text-label font-semibold text-[var(--l-eyebrow)]">
                    <Shield size={14} />
                    Dành cho sinh viên UIT · Miễn phí
                </span>
                <h1 className="text-[clamp(2.5rem,5vw,60px)] leading-[1.08] font-extrabold tracking-[-.03em] text-[var(--l-text)]">
                    Học chung, chia sẻ chung, ở cùng một nơi.
                </h1>
                <p className="text-lg leading-[1.7] text-[var(--l-muted)]">
                    UIT Connect gom thư viện tài liệu đã kiểm duyệt, diễn đàn
                    hỏi đáp và server riêng cho nhóm học tập vào một ứng dụng.
                </p>
                <form
                    onSubmit={submit}
                    className="flex h-[60px] w-full max-w-[460px] items-center gap-3 rounded-full border border-[var(--l-line)] bg-[var(--l-surface)] pr-[7px] pl-6 shadow-[var(--l-shadow)]"
                >
                    <label htmlFor="landing-email" className="sr-only">
                        Email sinh viên
                    </label>
                    <input
                        id="landing-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email sinh viên @gm.uit.edu.vn"
                        className="min-w-0 flex-1 bg-transparent text-[15px] text-[var(--l-text)] outline-none placeholder:text-[var(--l-muted)]"
                    />
                    <button
                        type="submit"
                        aria-label="Đăng ký với email"
                        className="grid size-[46px] shrink-0 place-items-center rounded-full bg-accent text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <ArrowRight size={20} />
                    </button>
                </form>
                <div className="flex flex-wrap gap-4 text-sm text-[var(--l-muted)]">
                    {[
                        'Tài liệu được kiểm duyệt',
                        'Đăng bài ẩn danh',
                        'Gọi video nhóm',
                    ].map((x) => (
                        <span key={x} className="flex items-center gap-2">
                            <Check
                                size={20}
                                className="rounded-full bg-[#22C3A6] p-1 text-[#0B1230]"
                            />
                            {x}
                        </span>
                    ))}
                </div>
            </div>
            <div className="hidden lg:block">
                <LandingIllustration index={0} />
            </div>
        </section>
    );
}
