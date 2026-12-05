const KIB = 1024;
const MIB = KIB * 1024;
const GIB = MIB * 1024;

export function formatFileSize(sizeBytes: number): string {
    const bytes = Math.max(0, sizeBytes);
    if (bytes < KIB) return `${bytes} B`;
    if (bytes < MIB) return `${(bytes / KIB).toFixed(1)} KB`;
    if (bytes < GIB) return `${(bytes / MIB).toFixed(1)} MB`;
    return `${(bytes / GIB).toFixed(1)} GB`;
}

/**
 * Kiểu trang minh hoạ cho thumbnail tài liệu, đoán từ tiêu đề và tên tệp
 * (slide → slide, bài tập/lời giải → bài tập, đồ án/báo cáo → đồ án, còn lại → đề thi).
 */
export function documentPageKind(
    title = '',
    fileName = ''
): 'exam' | 'slide' | 'exercise' | 'project' {
    const text = `${title} ${fileName}`.toLowerCase();
    if (/slide|bài giảng|\.pptx?\b/.test(text)) return 'slide';
    if (/bài tập|lời giải|exercise/.test(text)) return 'exercise';
    if (/đồ án|báo cáo|project|report/.test(text)) return 'project';
    return 'exam';
}

/** Nhãn loại tệp in hoa từ phần mở rộng ("de-thi.pdf" → "PDF"); rỗng nếu không có. */
export function documentFileType(fileName = ''): string {
    const extension = fileName.includes('.') ? fileName.split('.').pop() : '';
    return extension ? extension.toUpperCase() : '';
}
