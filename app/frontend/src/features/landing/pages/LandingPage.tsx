import {
    Comet,
    LandingWave,
    Planet,
    Sparkle,
    StarField,
} from '@/features/landing/components/LandingDecor';
import { LandingFaq } from '@/features/landing/components/LandingFaq';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingForumSection } from '@/features/landing/components/LandingForumSection';
import { LandingHero } from '@/features/landing/components/LandingHero';
import { LandingLibrarySection } from '@/features/landing/components/LandingLibrarySection';
import { LandingNav } from '@/features/landing/components/LandingNav';
import { LandingServerSection } from '@/features/landing/components/LandingServerSection';
import { useCanvasZoom } from '@/features/landing/landing.hooks';

/** Trang trí phía trên của canvas (sao, hành tinh, sao chổi, sparkle quanh hero). */
function HeroDecor() {
    return (
        <>
            <StarField />
            <Planet x={40} y={120} size={112} fill="#E2566B" shade="#B83C52" />
            <Planet
                x={1240}
                y={250}
                size={128}
                fill="#4C6FE0"
                shade="#3654B8"
            />
            <Planet x={1110} y={70} size={52} fill="#F2626B" shade="#C8454F" />
            <Comet x={560} y={190} length={150} color="#F5B841" />
            <Comet x={1000} y={40} length={110} color="#22C3A6" />
            <Comet x={30} y={690} length={110} color="#22C3A6" />
            <Comet x={1180} y={420} length={90} color="#F2626B" />
            <Sparkle x={160} y={80} size={18} />
            <Sparkle x={1330} y={160} size={16} />
            <Sparkle x={980} y={560} size={12} />
            <Sparkle x={330} y={640} size={14} />
        </>
    );
}

/**
 * Landing L01. Từ `lg` là canvas 1440×4060 định vị tuyệt đối đúng toạ độ thiết
 * kế (thu nhỏ đều khi viewport hẹp hơn 1440px); nền và sóng kéo giãn hết bề rộng.
 * Dưới `lg` các khối xếp dọc, minh hoạ thu theo bề rộng cột.
 */
export default function LandingPage() {
    const zoom = useCanvasZoom();
    return (
        <main id="top" className="relative overflow-hidden bg-l-bg text-l-text">
            <div className="relative lg:h-[4060px]" style={{ zoom }}>
                <div aria-hidden="true" className="hidden lg:block">
                    <div className="absolute inset-x-0 top-[838px] h-[2302px] bg-l-bg2" />
                    <LandingWave fill="bg2" className="top-[700px] z-[1]" />
                    <LandingWave fill="bg" className="top-[3000px] z-[1]" />
                </div>
                <div className="relative lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-[1440px] lg:-translate-x-1/2">
                    <div aria-hidden="true" className="hidden lg:contents">
                        <HeroDecor />
                    </div>
                    <LandingNav />
                    <LandingHero />
                    <LandingLibrarySection />
                    <LandingForumSection />
                    <LandingServerSection />
                    <LandingFaq />
                </div>
                <LandingFooter />
            </div>
        </main>
    );
}
