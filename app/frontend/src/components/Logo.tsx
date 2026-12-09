import { Link } from 'react-router-dom';

import LogoImage from '@/assets/images/uit-connect-mark.svg';

export function Logo() {
    return (
        <Link
            aria-label="Về trang chủ UIT Connect"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent"
            to="/"
        >
            <img
                alt="UIT Connect"
                className="size-10 object-contain md:size-12"
                src={LogoImage}
            />
            <span className="whitespace-nowrap text-xl font-bold tracking-tight text-strong">
                UIT Connect
            </span>
        </Link>
    );
}
