import { Tabs } from '@/components/common/Tabs';
import { useTheme } from '@/context/useTheme';
import type { ThemePreference } from '@/lib/theme';

function ThemePreview({
    label,
    background,
}: {
    label: string;
    background: string;
}) {
    return (
        <>
            <span
                aria-hidden="true"
                className={`theme-preview relative block h-16 w-full rounded-[10px] border border-line ${background}`}
            >
                <span className="absolute left-2 right-[30%] top-2 h-3 rounded border border-neutral-400/25 bg-white/20" />
                <span className="absolute bottom-2 left-2 h-3 w-[34px] rounded bg-accent" />
            </span>
            <span>{label}</span>
        </>
    );
}
export function ThemePreferenceField() {
    const { preference, setPreference } = useTheme();
    return (
        <section className="space-y-3">
            <h2 className="text-section font-semibold text-strong">
                Giao diện
            </h2>
            <Tabs<ThemePreference>
                variant="segmented"
                label="Giao diện"
                value={preference}
                onValueChange={setPreference}
                className="[&_[role=tablist]]:flex [&_[role=tablist]]:w-full [&_[role=tablist]]:gap-3 [&_[role=tablist]]:overflow-visible [&_[role=tablist]]:border-0 [&_[role=tablist]]:bg-transparent [&_[role=tab]]:min-w-0 [&_[role=tab]]:flex-1 [&_[role=tab]]:flex-col [&_[role=tab]]:gap-1.5 [&_[role=tab]]:border-0 [&_[role=tab]]:bg-transparent [&_[role=tab]]:p-0 [&_[role=tab]]:text-muted [&_[role=tab][aria-selected=true]]:text-strong [&_[role=tab][aria-selected=true]_.theme-preview]:outline-2 [&_[role=tab][aria-selected=true]_.theme-preview]:outline-offset-2 [&_[role=tab][aria-selected=true]_.theme-preview]:outline-accent [&_[role=tabpanel]]:hidden"
                items={[
                    {
                        value: 'light',
                        label: (
                            <ThemePreview
                                label="Sáng"
                                background="bg-[#F3F5FA]"
                            />
                        ),
                        content: null,
                    },
                    {
                        value: 'dark',
                        label: (
                            <ThemePreview
                                label="Tối"
                                background="bg-[#121212]"
                            />
                        ),
                        content: null,
                    },
                    {
                        value: 'system',
                        label: (
                            <ThemePreview
                                label="Theo hệ thống"
                                background="bg-[linear-gradient(90deg,#F3F5FA_50%,#121212_50%)]"
                            />
                        ),
                        content: null,
                    },
                ]}
            />
        </section>
    );
}
