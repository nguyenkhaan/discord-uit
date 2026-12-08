import { Check, ChevronRight, Shield } from 'lucide-react';
import { useState, type CSSProperties, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/common/Card';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { FitBox } from '@/features/landing/components/FitBox';
import { Planet } from '@/features/landing/components/LandingDecor';
import { DocumentPageThumb } from '@/components/common/DocumentPageThumb';
import {
    MockAction,
    MockBubble,
    MockCard,
    MockServerCard,
} from '@/features/landing/components/LandingMockCards';
import { useMouseParallax } from '@/features/landing/landing.hooks';
import { cn } from '@/lib/utils';

const HIGHLIGHTS = [
    'Tài liệu được kiểm duyệt',
    'Đăng bài ẩn danh',
    'Gọi video nhóm',
] as const;

const STORY_SERVERS = [
    { hue: 215, live: true },
    { hue: 160, live: false },
    { hue: 25, live: false },
    { hue: 330, live: false },
] as const;

const STORY_PEOPLE = [
    { hue: 205, name: 'Nguyễn Minh Anh' },
    { hue: 28, name: 'Trần Quốc Bảo' },
] as const;

function StoryRing({
    live = false,
    children,
}: {
    live?: boolean;
    children: React.ReactNode;
}) {
    return (
        <span
            className={cn(
                'relative inline-flex rounded-full border-2 p-0.5',
                live ? 'lp-speak-pulse border-accent' : 'border-line'
            )}
        >
            {children}
        </span>
    );
}

/** Cửa sổ trình duyệt mô phỏng trang chủ ứng dụng. */
function AppWindow() {
    return (
        <div className="lp-hero-art lp-card-hover [--d:250ms] [--float:11.5s] pointer-events-auto theme-light absolute top-[30px] left-[60px] z-[2] w-[440px] overflow-hidden rounded-[14px] bg-surface text-default shadow-l">
            <div className="flex h-[34px] items-center gap-1.5 border-b border-line px-3">
                <i className="size-2.5 rounded-full bg-l-coral" />
                <i className="size-2.5 rounded-full bg-l-amber" />
                <i className="size-2.5 rounded-full bg-l-mint" />
                <span className="mx-auto text-caption text-faint">
                    uitconnect.app/home
                </span>
            </div>
            <div className="flex flex-col gap-3 p-3.5">
                <div className="flex gap-3">
                    {STORY_SERVERS.map(({ hue, live }) => (
                        <StoryRing key={hue} live={live}>
                            <PlaceholderPic
                                seed={`server-${hue}`}
                                hue={hue}
                                variant="server"
                                className="size-10 rounded-full"
                            />
                        </StoryRing>
                    ))}
                    {STORY_PEOPLE.map(({ hue, name }) => (
                        <StoryRing key={hue}>
                            <UserAvatar
                                name={name}
                                hue={hue}
                                size={40}
                                online
                            />
                        </StoryRing>
                    ))}
                </div>
                <Card padding="none" className="overflow-hidden">
                    <div className="flex items-center gap-2 px-3 py-2.5">
                        <UserAvatar name="Võ Ngọc Trâm" hue={265} size={26} />
                        <span className="text-caption font-semibold text-strong">
                            Võ Ngọc Trâm
                        </span>
                        <span className="text-caption text-faint">#cs106</span>
                    </div>
                    <div className="px-3 pb-2 text-label font-semibold text-strong">
                        Kinh nghiệm qua môn CS106 Trí tuệ nhân tạo: nên ôn phần
                        nào trước?
                    </div>
                    <PlaceholderPic
                        seed="cs106"
                        hue={265}
                        className="h-[150px] w-full"
                    />
                    <div className="flex gap-1.5 px-3 py-2">
                        <MockAction
                            kind="vote"
                            count={86}
                            active
                            iconSize={12}
                            className="h-[26px]"
                        />
                        <MockAction
                            kind="comment"
                            count={24}
                            iconSize={12}
                            className="h-[26px]"
                        />
                    </div>
                </Card>
            </div>
        </div>
    );
}

function HeroIllustration() {
    return (
        <>
            <div className="lp-parallax [--p-depth:-10px] pointer-events-none absolute inset-0 z-[1]">
                <Planet
                    x={470}
                    y={10}
                    size={180}
                    fill="#22C3A6"
                    shade="#179C85"
                    className="lp-planet [--d:400ms] [--float:9.5s]"
                />
            </div>
            <div className="lp-parallax [--p-depth:6px] pointer-events-none absolute inset-0 z-[2]">
                <AppWindow />
            </div>
            <div className="lp-parallax [--p-depth:14px] pointer-events-none absolute inset-0 z-[3]">
                <MockServerCard
                    className="lp-hero-right [--d:550ms] [--float:9.5s] pointer-events-auto top-[290px] left-[400px] z-[3] rotate-6"
                    hue={215}
                    name="SE347 · Nhóm 7"
                    members="8 thành viên"
                    live="LIVE · 3 người"
                />
                <MockCard className="lp-hero-left [--d:650ms] [--float:10.5s] pointer-events-auto top-[330px] -left-5 z-[3] w-[170px] -rotate-7 p-3">
                    <DocumentPageThumb kind="slide" label="PDF · 48 tr" />
                    <div className="mt-2 line-clamp-2 text-caption font-semibold text-strong">
                        Slide Chương 3 – React Hooks và quản lý state
                    </div>
                </MockCard>
            </div>
            <div className="lp-parallax [--p-depth:18px] absolute inset-0 z-[4] pointer-events-none">
                <MockBubble
                    className="lp-hero-bubble [--d:800ms] [--float:8.5s] pointer-events-auto top-[500px] left-40"
                    author="Phạm Gia Huy"
                    authorHue={150}
                >
                    Mình vào gọi sau 5 phút nhé!
                </MockBubble>
            </div>
        </>
    );
}

export function LandingHero() {
    const [email, setEmail] = useState('');
    const navigate = useNavigate();
    const parallaxRef = useMouseParallax<HTMLElement>();

    function submit(event: FormEvent) {
        event.preventDefault();
        navigate(`/register?${new URLSearchParams({ email: email.trim() })}`, {
            viewTransition: true,
        });
    }

    return (
        <section
            ref={parallaxRef}
            id="tinh-nang"
            className="relative z-[2] flex flex-col gap-12 px-5 pt-8 pb-16 lg:absolute lg:top-[84px] lg:left-0 lg:block lg:h-[620px] lg:w-[1440px] lg:p-0 lg:pt-[100px] lg:pl-[140px]"
        >
            <div className="relative z-[2] flex max-w-[560px] flex-col gap-5 lg:w-[560px]">
                <span className="lp-rise inline-flex h-8 items-center gap-2 self-start rounded-full border border-l-line bg-l-surface px-3.5 text-label font-semibold text-l-eyebrow">
                    <Shield size={14} strokeWidth={1.6} aria-hidden="true" />
                    Dành cho sinh viên UIT · Miễn phí
                </span>
                <h1 className="lp-rise [--d:100ms] text-[40px] leading-[1.08] font-extrabold tracking-[-.03em] text-l-text sm:text-[52px] lg:text-[60px]">
                    Học chung, chia sẻ chung, ở cùng một nơi.
                </h1>
                <p className="lp-rise [--d:200ms] text-lg leading-[1.7] text-l-muted">
                    UIT Connect gom thư viện tài liệu đã kiểm duyệt, diễn đàn
                    hỏi đáp và server riêng cho nhóm học tập vào một ứng dụng.
                </p>
                <form
                    onSubmit={submit}
                    className="lp-rise [--d:300ms] flex h-[60px] w-full max-w-[460px] items-center gap-3 rounded-full border border-l-line bg-l-surface pr-[7px] pl-6 text-[15px] shadow-l transition-[border-color,box-shadow] focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20"
                >
                    <label htmlFor="landing-email" className="sr-only">
                        Email sinh viên
                    </label>
                    <input
                        id="landing-email"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="email@gmail.com"
                        className="min-w-0 flex-1 bg-transparent text-l-text outline-none placeholder:text-l-muted"
                    />
                    <button
                        type="submit"
                        aria-label="Đăng ký với email"
                        className="grid size-[46px] shrink-0 place-items-center rounded-full bg-accent text-white transition-[transform,scale,translate] hover:translate-x-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <ChevronRight
                            size={20}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    </button>
                </form>
                <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
                    {HIGHLIGHTS.map((highlight, index) => (
                        <li
                            key={highlight}
                            className="lp-rise flex items-center gap-2 text-body text-l-muted"
                            style={
                                {
                                    '--d': `${400 + index * 80}ms`,
                                } as CSSProperties
                            }
                        >
                            <span className="inline-flex size-5 items-center justify-center rounded-full bg-l-mint text-l-ink">
                                <Check
                                    size={12}
                                    strokeWidth={3}
                                    aria-hidden="true"
                                />
                            </span>
                            {highlight}
                        </li>
                    ))}
                </ul>
            </div>
            <FitBox
                width={640}
                height={600}
                className="lg:absolute lg:top-10 lg:left-[720px]"
            >
                <HeroIllustration />
            </FitBox>
        </section>
    );
}