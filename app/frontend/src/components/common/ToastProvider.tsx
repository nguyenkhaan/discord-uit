import { ToastContainer } from 'react-toastify';

import { useTheme } from '@/context/useTheme';

export function ToastProvider() {
    const { resolvedTheme } = useTheme();

    return (
        <ToastContainer
            position="top-right"
            theme={resolvedTheme}
            autoClose={3000}
            newestOnTop
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
            aria-label="Thông báo"
        />
    );
}
