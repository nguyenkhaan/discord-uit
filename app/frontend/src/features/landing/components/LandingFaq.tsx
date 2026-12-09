import { Plus, Shield } from 'lucide-react';
import { useState } from 'react';

import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Pill } from '@/components/common/Pill';
import { Progress } from '@/components/common/Progress';
import { FitBox } from '@/features/landing/components/FitBox';
import {
    RingedPlanet,
    Sparkle,
} from '@/features/landing/components/LandingDecor';
import { MockCard } from '@/features/landing/components/LandingMockCards';
import {
    LandingCopy,
    LandingEyebrow,
    LandingHeading,
    LandingParagraph,
    LandingSection,
} from '@/features/landing/components/LandingSection';
import { cn } from '@/lib/utils';

const QUESTIONS = [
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
        'Bài viết hiển thị bằng một biệt danh riêng; chỉ quản trị viên có thể xem danh tính khi xử lý vi phạm.',
    ],
    [
        'Người ngoài có tìm thấy server của nhóm tôi không?',
        'Không. Server nhóm là riêng tư, chỉ người được mời mới có thể tham gia.',
    ],
    [
        'Tôi báo cáo nội dung vi phạm ở đâu?',
        'Dùng nút báo cáo trên bài viết, bình luận hoặc tài liệu; quản trị viên sẽ xem xét và xử lý.',
    ],
] as const;

function ModerationCards() {
    return (
        <>
            <MockCard className="lp-drift-a [--float:9.5s] [--float-delay:-1s] top-[60px] left-10 z-[1] w-[230px] -rotate-6 p-4">
                <Pill tone="warn">Chờ duyệt</Pill>
                <div className="mt-2.5 font-bold text-strong">
                    Đề cương Mạng máy tính HK1
                </div>
                <div className="mt-1 text-caption text-faint">
                    Đang chờ quản trị viên duyệt
                </div>
                <Progress value={66} className="mt-3" />
            </MockCard>
            <MockCard className="lp-drift-b [--float:10.6s] [--float-delay:-3.2s] top-0 left-[230px] z-[2] w-[220px] rotate-5">
                <PlaceholderPic
                    seed="os-slides"
                    hue={160}
                    className="h-[120px] w-full"
                />
                <div className="px-3.5 py-3">
                    <Pill tone="pos">Đã duyệt</Pill>
                    <div className="mt-2 text-caption font-semibold text-strong">
                        Slide ôn tập Hệ điều hành
                    </div>
                </div>
            </MockCard>
            <MockCard className="lp-drift-c [--float:8.8s] [--float-delay:-2s] top-[250px] left-[120px] z-[3] w-[270px] -rotate-2 p-4">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-l-line bg-accent-soft text-accent-ink">
                        <Shield
                            size={18}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    </span>
                    <div className="flex flex-col">
                        <span className="font-bold text-strong">
                            Báo cáo đã được xử lý
                        </span>
                        <span className="text-caption text-faint">
                            Nội dung vi phạm đã bị gỡ
                        </span>
                    </div>
                </div>
            </MockCard>
        </>
    );
}

export function LandingFaq() {
    const [open, setOpen] = useState<number | null>(0);
    return (
        <LandingSection
            id="hoi-dap"
            className="lg:top-[3080px]"
            decor={
                <>
                    <Sparkle
                        x={60}
                        y={60}
                        size={14}
                        className="lp-sparkle [--float:4.3s]"
                    />
                    <RingedPlanet
                        x={1300}
                        y={20}
                        size={128}
                        className="lp-planet [--float:10.5s]"
                    />
                </>
            }
        >
            <FitBox width={520} height={520}>
                <ModerationCards />
            </FitBox>
            <LandingCopy className="lg:w-[600px]">
                <LandingEyebrow>Hỏi đáp</LandingEyebrow>
                <LandingHeading withRule={false}>
                    Câu hỏi thường gặp
                </LandingHeading>
                <LandingParagraph>
                    Những điều sinh viên hay hỏi trước khi bắt đầu.
                </LandingParagraph>
                <div className="mt-2 flex flex-col">
                    {QUESTIONS.map(([question, answer], index) => {
                        const isOpen = open === index;
                        const panelId = `landing-faq-${index}`;
                        return (
                            <div key={question}>
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={panelId}
                                    onClick={() =>
                                        setOpen(isOpen ? null : index)
                                    }
                                    className={cn(
                                        'flex w-full items-center px-5 py-4 text-left text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                        isOpen
                                            ? 'rounded-[10px] bg-accent text-white'
                                            : 'border-b border-l-line text-l-text hover:text-l-eyebrow'
                                    )}
                                >
                                    {question}
                                    {!isOpen && (
                                        <Plus
                                            size={16}
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                            className="ml-auto shrink-0 text-l-muted"
                                        />
                                    )}
                                </button>
                                <div
                                    id={panelId}
                                    inert={!isOpen}
                                    className={cn(
                                        'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]',
                                        isOpen
                                            ? 'grid-rows-[1fr] opacity-100'
                                            : 'grid-rows-[0fr] opacity-0'
                                    )}
                                >
                                    <div className="overflow-hidden">
                                        <p className="mt-3.5 mb-2.5 ml-5 border-l-[3px] border-accent pl-4 text-body leading-[1.7] text-l-muted">
                                            {answer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </LandingCopy>
        </LandingSection>
    );
}