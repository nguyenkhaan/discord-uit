import heroDark from '@/features/landing/assets/illustrations/0-dark.png';
import heroLight from '@/features/landing/assets/illustrations/0-light.png';
import libraryDark from '@/features/landing/assets/illustrations/1-dark.png';
import libraryLight from '@/features/landing/assets/illustrations/1-light.png';
import forumDark from '@/features/landing/assets/illustrations/2-dark.png';
import forumLight from '@/features/landing/assets/illustrations/2-light.png';
import serverDark from '@/features/landing/assets/illustrations/3-dark.png';
import serverLight from '@/features/landing/assets/illustrations/3-light.png';
import faqDark from '@/features/landing/assets/illustrations/4-dark.png';
import faqLight from '@/features/landing/assets/illustrations/4-light.png';
const images = [
    [heroLight, heroDark],
    [libraryLight, libraryDark],
    [forumLight, forumDark],
    [serverLight, serverDark],
    [faqLight, faqDark],
] as const;
export function LandingIllustration({ index }: { index: 0 | 1 | 2 | 3 | 4 }) {
    return (
        <div aria-hidden="true" className="pointer-events-none w-full">
            <img
                src={images[index][0]}
                alt=""
                className="h-auto w-full dark:hidden"
            />
            <img
                src={images[index][1]}
                alt=""
                className="hidden h-auto w-full dark:block"
            />
        </div>
    );
}
