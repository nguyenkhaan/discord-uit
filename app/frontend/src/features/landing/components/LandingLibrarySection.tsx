import { FitBox } from '@/features/landing/components/FitBox';
import { Planet, Sparkle } from '@/features/landing/components/LandingDecor';
import { MockDocCard } from '@/features/landing/components/LandingMockCards';
import {
    LandingCopy,
    LandingCta,
    LandingEyebrow,
    LandingHeading,
    LandingParagraph,
    LandingSection,
} from '@/features/landing/components/LandingSection';

export function LandingLibrarySection() {
    return (
        <LandingSection
            id="thu-vien"
            className="max-lg:bg-l-bg2 lg:top-[900px]"
            decor={
                <>
                    <Planet
                        x={1320}
                        y={40}
                        size={80}
                        fill="#F2626B"
                        shade="#C8454F"
                        className="lp-planet [--float:9.5s]"
                    />
                    <Sparkle
                        x={1290}
                        y={10}
                        size={16}
                        className="lp-sparkle [--float:4.5s]"
                    />
                </>
            }
        >
            <FitBox width={560} height={560}>
                <MockDocCard
                    className="lp-drift-a [--float:9s] [--float-delay:-0.5s] top-0 left-5 z-[1] -rotate-4"
                    hue={215}
                    heading="Đề thi · có đáp án"
                    kind="exam"
                    type="PDF"
                    pages="12 trang"
                />
                <MockDocCard
                    className="lp-drift-b [--float:10.5s] [--float-delay:-3s] top-[60px] left-[250px] z-[2] rotate-5"
                    hue={160}
                    heading="Slide bài giảng"
                    kind="slide"
                    type="PDF"
                    pages="48 trang"
                />
                <MockDocCard
                    className="lp-drift-c [--float:9.8s] [--float-delay:-1.8s] top-[280px] left-2.5 z-[2] rotate-3"
                    hue={25}
                    heading="Bài tập & lời giải"
                    kind="exercise"
                    type="DOCX"
                    pages="9 trang"
                />
                <MockDocCard
                    className="lp-drift-a [--float:11s] [--float-delay:-4.2s] top-[320px] left-[260px] z-[3] -rotate-5"
                    hue={330}
                    heading="Đồ án mẫu"
                    kind="project"
                    type="PDF"
                    pages="36 trang"
                />
            </FitBox>
            <LandingCopy className="lg:w-[520px]">
                <LandingEyebrow>Thư viện tài liệu</LandingEyebrow>
                <LandingHeading>
                    Đề thi, slide và lời giải, đã được kiểm duyệt
                </LandingHeading>
                <LandingParagraph>
                    Sinh viên tải tài liệu lên, hệ thống kiểm tra tự động và gợi
                    ý phân loại, sau đó quản trị viên duyệt trước khi công khai.
                    Tìm theo tiêu đề, tag, bộ sưu tập hoặc cả nội dung bên trong
                    tệp.
                </LandingParagraph>
                <LandingParagraph>
                    Mỗi tài liệu có bản xem trước để bạn biết mình sắp tải gì,
                    và có thể chia sẻ thẳng vào server của nhóm.
                </LandingParagraph>
                <LandingCta to="/documents">Khám phá thư viện</LandingCta>
            </LandingCopy>
        </LandingSection>
    );
}
