import { cn } from '@/lib/utils';
export function DocumentThumb({
    fileName,
    className,
}: {
    fileName: string;
    className?: string;
}) {
    const type = fileName.split('.').pop()?.toUpperCase() || 'TỆP';
    return (
        <div
            aria-hidden="true"
            className={cn(
                'relative aspect-[3/4] overflow-hidden rounded-lg border border-thumb bg-white p-[11%] shadow-e1',
                className
            )}
        >
            <div className="space-y-[5%]">
                {[70, 86, 50, 34, 94, 88, 64, 34, 90, 82].map(
                    (width, index) => (
                        <i
                            key={index}
                            className="block h-[3px] rounded-sm bg-[#DDE2EA]"
                            style={{
                                width: `${width}%`,
                                background: index === 1 ? '#3A4256' : undefined,
                            }}
                        />
                    )
                )}
            </div>
            <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                {type}
            </span>
        </div>
    );
}
