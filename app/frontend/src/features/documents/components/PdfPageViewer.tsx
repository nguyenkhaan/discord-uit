import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

function PageCanvas({ pdf, number, thumbnail = false }: { pdf: PDFDocumentProxy; number: number; thumbnail?: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const holderRef = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

    useEffect(() => {
        const holder = holderRef.current;
        if (!holder) return;
        if (visible) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setVisible(true);
                observer.disconnect();
            }
        }, { rootMargin: '300px' });
        observer.observe(holder);
        return () => observer.disconnect();
    }, [visible]);

    useEffect(() => {
        if (!visible || !canvasRef.current) return;
        let cancelled = false;
        let renderTask: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined;
        void pdf.getPage(number).then((page) => {
            if (cancelled || !canvasRef.current) return;
            const scale = (thumbnail ? 130 : 760) / page.getViewport({ scale: 1 }).width;
            const viewport = page.getViewport({ scale });
            const canvas = canvasRef.current;
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            renderTask = page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport });
            void renderTask.promise.catch(() => undefined);
        }).catch(() => undefined); // The document may already be destroyed while a new file loads.
        return () => {
            cancelled = true;
            void renderTask?.cancel();
        };
    }, [pdf, number, thumbnail, visible]);

    return <div ref={holderRef} className={cn('bg-white', thumbnail ? 'min-h-[180px]' : 'min-h-[900px]')}><canvas ref={canvasRef} className="block w-full" aria-label={`Trang ${number}`} /></div>;
}

export function PdfPageViewer({ file }: { file: Blob }) {
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [error, setError] = useState(false);
    const [current, setCurrent] = useState(1);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let active = true;
        let task: PDFDocumentLoadingTask | undefined;
        void Promise.all([file.arrayBuffer(), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([buffer, worker]) => {
            if (!active) return undefined;
            GlobalWorkerOptions.workerSrc = worker.default;
            task = getDocument({ data: buffer });
            return task.promise;
        }).then((loaded) => {
            if (loaded && active) setPdf(loaded);
        }).catch(() => { if (active) setError(true); });
        // Each getDocument spawns its own worker thread; only destroy() ends it (cleanup() just drops page caches).
        return () => { active = false; void task?.destroy(); };
    }, [file]);

    function goToPage(number: number) {
        scrollRef.current?.querySelector(`[data-page="${number}"]`)?.scrollIntoView({ block: 'start' });
        setCurrent(number);
    }

    if (error) return <p role="alert" className="p-4 text-neg">Không thể hiển thị PDF.</p>;
    if (!pdf) return <p className="p-4 text-muted">Đang tải PDF…</p>;
    const pages = Array.from({ length: pdf.numPages }, (_, index) => index + 1);
    return <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-center gap-3 border-b border-line p-2 text-label">
            <Button variant="secondary" size="sm" disabled={current === 1} onClick={() => goToPage(current - 1)}>Trang trước</Button>
            <span>Trang {current} / {pdf.numPages}</span>
            <Button variant="secondary" size="sm" disabled={current === pdf.numPages} onClick={() => goToPage(current + 1)}>Trang sau</Button>
        </div>
        <div className="flex min-h-0 flex-1">
            <nav aria-label="Các trang PDF" className="hidden w-40 shrink-0 overflow-y-auto border-r border-line p-2 lg:block">
                {pages.map((number) => <button type="button" key={number} onClick={() => goToPage(number)} aria-current={current === number ? 'page' : undefined} className="mb-2 w-full rounded border border-line p-1 text-caption focus-visible:outline-2 focus-visible:outline-accent"><PageCanvas pdf={pdf} number={number} thumbnail />Trang {number}</button>)}
            </nav>
            <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto p-3" onScroll={(event) => {
                const page = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-page]')).find((element) => element.getBoundingClientRect().bottom > event.currentTarget.getBoundingClientRect().top + 20);
                if (page) setCurrent(Number(page.dataset.page));
            }}>
                {pages.map((number) => <div key={number} data-page={number} className="mx-auto mb-4 max-w-[760px]"><PageCanvas pdf={pdf} number={number} /></div>)}
            </div>
        </div>
    </div>;
}
