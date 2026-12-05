import type { CSSProperties, ReactNode } from 'react';

import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { cn } from '@/lib/utils';

export type DocumentPageKind = 'exam' | 'slide' | 'exercise' | 'project';

/** Một dòng chữ giả trên trang tài liệu (`.ln2` của thiết kế). */
function Line({
    className,
    style,
}: {
    className?: string;
    style?: CSSProperties;
}) {
    return (
        <i
            className={cn(
                'block h-[4.2%] min-h-[2px] rounded-[2px] bg-paper-line',
                className
            )}
            style={style}
        />
    );
}

function ExamPage() {
    return (
        <>
            <Line className="mx-auto w-[70%]" />
            <Line className="mx-auto mt-[6%] h-[5.5%] w-[86%] bg-paper-ink" />
            <Line className="mx-auto mt-[5%] mb-[10%] w-1/2" />
            <Line className="h-[4%] w-[34%] bg-paper-muted" />
            <Line className="mt-[5%] w-[94%]" />
            <Line className="mt-[5%] w-[88%]" />
            <Line className="mt-[5%] w-[64%]" />
            <Line className="mt-[9%] h-[4%] w-[34%] bg-paper-muted" />
            <Line className="mt-[5%] w-[90%]" />
            <Line className="mt-[5%] w-[82%]" />
        </>
    );
}

function SlidePage() {
    return (
        <div className="absolute inset-0 flex flex-col">
            <div className="h-[46%] bg-[hsl(160_55%_40%)] p-[12%]">
                <Line className="h-[9%] w-[72%] bg-white" />
                <Line className="mt-[7%] w-[46%] bg-white/70" />
            </div>
            <div className="px-[12%] py-[10%]">
                <Line className="w-[88%]" />
                <Line className="mt-[5%] w-[76%]" />
                <Line className="mt-[5%] w-[82%]" />
                <Line className="mt-[5%] w-[54%]" />
            </div>
        </div>
    );
}

function ExercisePage() {
    return (
        <>
            <Line className="h-[5%] w-[52%] bg-paper-ink" />
            <Line className="mt-[8%] w-[94%]" />
            <Line className="mt-[5%] w-[88%]" />
            <div className="my-[8%] rounded-[3px] border border-paper-rule p-[7%]">
                <Line className="w-[70%]" />
                <Line className="mt-[5%] w-[52%]" />
            </div>
            <Line className="mt-[5%] w-[90%]" />
            <Line className="mt-[5%] w-[76%]" />
        </>
    );
}

function ProjectPage() {
    return (
        <div className="text-center">
            <Line className="mx-auto mt-[4%] w-[60%]" />
            <PlaceholderPic
                seed="project"
                hue={330}
                className="mx-auto mt-[10%] mb-[8%] h-[34%] w-[80%] rounded"
            />
            <Line className="mx-auto h-[6%] w-[84%] bg-paper-ink" />
            <Line className="mx-auto mt-[6%] w-[52%]" />
            <Line className="mx-auto mt-[20%] w-[40%]" />
        </div>
    );
}

const PAGES: Record<DocumentPageKind, () => ReactNode> = {
    exam: ExamPage,
    slide: SlidePage,
    exercise: ExercisePage,
    project: ProjectPage,
};

/**
 * Ảnh thu nhỏ trang tài liệu tỉ lệ 3:4 (`.thumb` của thiết kế) với bốn kiểu
 * trang: đề thi, slide, bài tập, đồ án. `label` là nhãn loại tệp góc dưới trái
 * (vd "PDF · 12 tr"); `children` cho phần phủ thêm như pill "Xem trước".
 */
export function DocumentPageThumb({
    kind,
    label,
    className,
    children,
}: {
    kind: DocumentPageKind;
    label?: string;
    className?: string;
    children?: ReactNode;
}) {
    const Page = PAGES[kind];
    return (
        <div
            className={cn(
                'relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-lg border border-thumb bg-white shadow-e1',
                className
            )}
        >
            <div aria-hidden="true" className="absolute inset-0 p-[11%]">
                <Page />
            </div>
            {label && (
                <span className="absolute bottom-1.5 left-1.5 whitespace-nowrap rounded bg-[rgb(17_24_39/.78)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {label}
                </span>
            )}
            {children}
        </div>
    );
}
