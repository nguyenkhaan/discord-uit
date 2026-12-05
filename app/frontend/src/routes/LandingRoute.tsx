import { Link } from 'react-router-dom';
export function LandingRoute() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-app p-6 text-center">
            <h1 className="text-title text-strong">UIT Connect</h1>
            <div className="flex gap-3">
                <Link
                    className="rounded-lg bg-accent px-4 py-2 text-on-accent"
                    to="/login"
                >
                    Đăng nhập
                </Link>
                <Link
                    className="rounded-lg border border-control px-4 py-2 text-default"
                    to="/register"
                >
                    Đăng ký
                </Link>
            </div>
        </main>
    );
}
