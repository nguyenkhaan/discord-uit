/**
 * Thời lượng từ `startedAt` tới `now` dạng "mm:ss" (phút có thể vượt 59).
 * Trả chuỗi rỗng khi thiếu hoặc sai thời điểm bắt đầu.
 */
export function formatCallDuration(
    startedAt: string | null | undefined,
    now: number
): string {
    const start = startedAt ? Date.parse(startedAt) : NaN;
    if (Number.isNaN(start)) return '';
    const elapsed = Math.max(0, Math.floor((now - start) / 1000));
    const minutes = Math.floor(elapsed / 60)
        .toString()
        .padStart(2, '0');
    const seconds = (elapsed % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
}
