import {
    Link2,
    MessageCircle,
    Mic,
    PhoneOff,
    ScreenShare,
    Video,
    type LucideIcon,
} from 'lucide-react';

import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { FitBox } from '@/features/landing/components/FitBox';
import { Planet, Sparkle } from '@/features/landing/components/LandingDecor';
import {
    MockBubble,
    MockCard,
    MockServerCard,
} from '@/features/landing/components/LandingMockCards';
import {
    LandingCopy,
    LandingCta,
    LandingEyebrow,
    LandingHeading,
    LandingParagraph,
    LandingSection,
} from '@/features/landing/components/LandingSection';
import { cn } from '@/lib/utils';

const CALL_TILES = [
    { tileHue: 205, name: 'Trần Quốc Bảo', hue: 28, speaking: true },
    { tileHue: 28, name: 'Nguyễn Minh Anh', hue: 205, speaking: false },
    { tileHue: 150, name: 'Phạm Gia Huy', hue: 150, speaking: false },
    { tileHue: 265, name: 'Nguyễn Khả An', hue: 225, speaking: false },
] as const;

const CALL_CONTROLS: readonly LucideIcon[] = [Mic, Video, ScreenShare];

const FEATURES: ReadonlyArray<{
    icon: LucideIcon;
    title: string;
    description: string;
}> = [
    {
        icon: MessageCircle,
        title: 'Chat theo thời gian thực',
        description: 'Trả lời, reaction, gửi ảnh và tài liệu từ thư viện.',
    },
    {
        icon: Video,
        title: 'Gọi video và chia sẻ màn hình',
        description:
            'Bắt đầu cuộc gọi ngay trong server, ai cũng tham gia được.',
    },
    {
        icon: Link2,
        title: 'Mời bằng link có hạn dùng',
        description: 'Đặt số lượt và thời hạn, thu hồi bất cứ lúc nào.',
    },
];

/** Thẻ cuộc gọi mô phỏng: lưới 4 người và thanh điều khiển, luôn nền tối. */
function MockCallCard() {
    return (
        <MockCard className="lp-drift-b [--float:10.8s] [--float-delay:-2.4s] top-0 left-[230px] z-[2] w-[330px] rotate-4 border-stage-control bg-stage p-2.5">
            <div className="grid grid-cols-2 gap-1.5">
                {CALL_TILES.map(({ tileHue, name, hue, speaking }) => (
                    <div
                        key={name}
                        className={cn(
                            'relative h-24 overflow-hidden rounded-[10px]',
                            speaking && 'lp-speak-pulse'
                        )}
                    >
                        <PlaceholderPic
                            seed={name}
                            hue={tileHue}
                            className="size-full"
                        />
                        <span className="absolute inset-0 flex items-center justify-center">
                            <UserAvatar name={name} hue={hue} size={48} />
                        </span>
                    </div>
                ))}
            </div>
            <div className="flex justify-center gap-2 pt-2.5">
                {CALL_CONTROLS.map((Icon, index) => (
                    <span
                        key={index}
                        className="flex size-8 items-center justify-center rounded-full bg-stage-control text-stage-ink"
                    >
                        <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                ))}
                <span className="flex h-8 w-11 items-center justify-center rounded-2xl bg-neg-fill text-white">
                    <PhoneOff size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
            </div>
        </MockCard>
    );
}

export function LandingServerSection() {
    return (
        <LandingSection
            id="server"
            className="max-lg:bg-l-bg2 lg:top-[2300px]"
            decor={
                <>
                    <Planet
                        x={1290}
                        y={40}
                        size={80}
                        fill="#F5B841"
                        shade="#CC9327"
                        className="lp-planet [--float:9.2s]"
                    />
                    <Sparkle
                        x={1250}
                        y={10}
                        size={14}
                        className="lp-sparkle [--float:4.6s]"
                    />
                </>
            }
        >
            <FitBox width={600} height={600}>
                <MockServerCard
                    className="lp-drift-a [--float:9.6s] [--float-delay:-0.8s] top-10 left-0 z-[1] -rotate-5"
                    hue={160}
                    name="CLB Học thuật AI"
                    members="142 thành viên"
                />
                <MockCallCard />
                <MockServerCard
                    className="lp-drift-a [--float:10.4s] [--float-delay:-4s] top-[300px] left-[250px] z-[3] -rotate-3"
                    hue={215}
                    name="SE347 · Nhóm 7"
                    members="8 thành viên"
                    live="LIVE · 3 người"
                />
                <MockBubble
                    className="lp-drift-c [--float:8.2s] [--float-delay:-1.5s] top-[380px] left-5"
                    author="Nguyễn Minh Anh"
                    authorHue={205}
                >
                    Bảo chia sẻ màn hình đi!
                </MockBubble>
            </FitBox>
            <LandingCopy className="lg:w-[520px]">
                <LandingEyebrow>Server nhóm</LandingEyebrow>
                <LandingHeading>
                    Phòng học riêng cho nhóm của bạn
                </LandingHeading>
                <LandingParagraph>
                    Mỗi nhóm đồ án, lớp hay CLB có một server riêng tư. Chỉ
                    người được mời mới vào được, không ai tìm thấy server của
                    bạn từ bên ngoài.
                </LandingParagraph>
                <ul className="mt-1 flex flex-col gap-3">
                    {FEATURES.map(({ icon: Icon, title, description }) => (
                        <li key={title} className="flex items-start gap-3.5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-l-line bg-l-surface text-l-eyebrow">
                                <Icon
                                    size={18}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="flex flex-col">
                                <span className="font-semibold text-l-text">
                                    {title}
                                </span>
                                <span className="text-body leading-[1.7] text-l-muted">
                                    {description}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
                <LandingCta to="/servers">Tạo server cho nhóm</LandingCta>
            </LandingCopy>
        </LandingSection>
    );
}
