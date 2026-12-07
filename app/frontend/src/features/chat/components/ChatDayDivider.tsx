interface ChatDayDividerProps {
    label: string;
}

export function ChatDayDivider({ label }: ChatDayDividerProps) {
    return (
        <div
            className="flex items-center gap-3 px-6 py-3 text-caption text-faint"
            role="separator"
        >
            <span className="h-px flex-1 bg-rule" />
            {label}
            <span className="h-px flex-1 bg-rule" />
        </div>
    );
}
