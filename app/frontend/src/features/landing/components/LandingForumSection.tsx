import { Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';

import { FitBox } from '@/features/landing/components/FitBox';
import {
    Comet,
    Planet,
    Sparkle,
} from '@/features/landing/components/LandingDecor';
import { MockPostCard } from '@/features/landing/components/LandingMockCards';
import {
    LandingCopy,
    LandingEyebrow,
    LandingHeading,
    LandingParagraph,
    LandingSection,
} from '@/features/landing/components/LandingSection';

export function LandingForumSection() {
    return (
        <LandingSection
            id="dien-dan"
            className="max-lg:bg-l-bg2 lg:top-[1600px]"
            decor={
                <>
                    <Planet
                        x={20}
                        y={120}
                        size={140}
                        fill="#5AA9F5"
                        shade="#3F86CF"
                        className="lp-planet [--float:11s]"
                    />
                    <Sparkle
                        x={170}
                        y={90}
                        size={14}
                        className="lp-sparkle [--float:4.2s]"
                    />
                    <Comet
                        x={1200}
                        y={520}
                        length={130}
                        color="#F5B841"
                        angle={-40}
                        className="lp-comet [--float:7.5s]"
                    />
                    <Comet
                        x={1240}
                        y={560}
                        length={110}
                        color="#F5B841"
                        angle={-40}
                        className="lp-comet [--float:8.8s]"
                    />
                </>
            }
        >
            <LandingCopy className="lg:ml-[120px] lg:w-[500px]">
                <LandingEyebrow>Diễn đàn</LandingEyebrow>
                <LandingHeading>Hỏi điều bạn ngại hỏi trên lớp</LandingHeading>
                <LandingParagraph>
                    Đăng câu hỏi, chia sẻ kinh nghiệm qua môn hay tìm thành viên
                    cho đồ án. Gắn tối đa 5 chủ đề để đúng người thấy bài của
                    bạn.
                </LandingParagraph>
                <LandingParagraph>
                    Có thể đăng ẩn danh với một biệt danh riêng cho từng bài.
                    Mọi bài viết được duyệt trước khi hiển thị, giúp diễn đàn
                    sạch spam.
                </LandingParagraph>
                <Link
                    to="/forum/new"
                    className="group mt-2 flex items-center gap-3 self-start rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                    <span className="grid size-11 place-items-center rounded-full bg-accent text-white transition-transform group-hover:translate-x-0.5">
                        <Pencil
                            size={18}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    </span>
                    <span className="text-caption font-bold tracking-[.12em] text-l-eyebrow uppercase">
                        Viết bài đầu tiên
                    </span>
                </Link>
            </LandingCopy>
            <FitBox width={620} height={560}>
                <MockPostCard
                    className="lp-drift-b [--float:10s] [--float-delay:-1s] top-0 left-[250px] z-[1] rotate-5"
                    author="Nguyễn Minh Anh"
                    authorHue={205}
                    meta="#react · Hôm qua"
                    title="Lộ trình tự học React năm 2026 cho người mới"
                    imageHue={200}
                    votes={142}
                    comments={31}
                />
                <MockPostCard
                    className="lp-drift-a [--float:11.2s] [--float-delay:-3.5s] top-[140px] left-5 z-[2] -rotate-4"
                    author="Cú Đêm #12"
                    meta="#tam-su · 2 ngày trước"
                    title="Áp lực deadline cuối kỳ, mọi người sắp xếp thời gian thế nào?"
                    imageHue={30}
                    votes={203}
                    comments={58}
                    anonymous
                />
                <MockPostCard
                    className="lp-drift-c [--float:9.2s] [--float-delay:-2s] top-[300px] left-[300px] z-[3] rotate-3"
                    author="Bùi Đăng Khoa"
                    authorHue={180}
                    meta="#spring-boot · 4 giờ trước"
                    title="Hỏi về cấu hình CORS trong Spring Boot 3 khi gọi từ Vite dev server"
                    excerpt="Mình đã thêm @CrossOrigin nhưng request preflight vẫn bị chặn 403. Có ai gặp trường hợp này với Spring Security 6 chưa?"
                    votes={12}
                    comments={7}
                    voted={false}
                />
            </FitBox>
        </LandingSection>
    );
}
