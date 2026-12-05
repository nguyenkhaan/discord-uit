import stars from '@/features/landing/assets/stars.svg';
import planetRed from '@/features/landing/assets/planet-red.svg';
import planetBlue from '@/features/landing/assets/planet-blue.svg';
import { LandingNav } from '@/features/landing/components/LandingNav';
import { LandingHero } from '@/features/landing/components/LandingHero';
import { LandingFeatureSection } from '@/features/landing/components/LandingFeatureSection';
import { LandingFaq } from '@/features/landing/components/LandingFaq';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
export default function LandingPage() {
    return (
        <main
            id="top"
            className="relative overflow-hidden bg-[var(--l-bg)] text-[var(--l-text)]"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[var(--l-star)] opacity-60"
                style={{
                    maskImage: `url(${stars})`,
                    maskSize: '1440px 4060px',
                    maskPosition: 'top center',
                    maskRepeat: 'no-repeat',
                }}
            />
            <img
                aria-hidden="true"
                alt=""
                src={planetRed}
                className="pointer-events-none absolute top-[110px] -left-14 hidden size-28 xl:block"
            />
            <img
                aria-hidden="true"
                alt=""
                src={planetBlue}
                className="pointer-events-none absolute top-[250px] right-[5%] hidden size-32 xl:block"
            />
            <LandingNav />
            <LandingHero />
            <svg
                aria-hidden="true"
                viewBox="0 0 1440 140"
                preserveAspectRatio="none"
                className="relative -mb-px h-20 w-full lg:h-[140px]"
            >
                <path
                    d="M0 70 C180 10 360 10 540 60 C720 110 900 120 1080 70 C1230 30 1340 40 1440 60 L1440 140 L0 140Z"
                    fill="var(--l-bg2)"
                />
            </svg>
            <div className="relative bg-[var(--l-bg2)]">
                <LandingFeatureSection index={0} />
                <LandingFeatureSection index={1} />
                <LandingFeatureSection index={2} />
            </div>
            <svg
                aria-hidden="true"
                viewBox="0 0 1440 140"
                preserveAspectRatio="none"
                className="relative -mt-px h-20 w-full bg-[var(--l-bg2)] lg:h-[140px]"
            >
                <path
                    d="M0 70 C180 10 360 10 540 60 C720 110 900 120 1080 70 C1230 30 1340 40 1440 60 L1440 140 L0 140Z"
                    fill="var(--l-bg)"
                />
            </svg>
            <LandingFaq />
            <LandingFooter />
        </main>
    );
}
