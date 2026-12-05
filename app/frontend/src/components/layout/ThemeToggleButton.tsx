import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useTheme } from '@/context/useTheme';
export function ThemeToggleButton() {
    const { resolvedTheme, toggleTheme } = useTheme();
    const Icon = resolvedTheme === 'dark' ? Sun : Moon;
    return (
        <Button
            aria-label="Đổi giao diện"
            onClick={toggleTheme}
            size="icon-lg"
            variant="secondary"
            className="border-line text-muted"
        >
            <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
        </Button>
    );
}
