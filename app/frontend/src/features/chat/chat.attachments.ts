export const MAX_CHAT_ATTACHMENTS = 5;
export const MAX_CHAT_ATTACHMENT_SIZE_MB = 5;
/** Loại ảnh BE chấp nhận */
export const CHAT_ATTACHMENT_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
/** Loại tệp tài liệu BE chấp nhận trong chat */
export const CHAT_DOCUMENT_TYPES = [
    'application/pdf',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const CHAT_DOCUMENT_EXTENSIONS = ['.pdf', '.txt', '.docx'];
export const CHAT_DOCUMENT_ACCEPT = '.pdf,.txt,.docx';

const MAX_CHAT_ATTACHMENT_SIZE_BYTES =
    MAX_CHAT_ATTACHMENT_SIZE_MB * 1024 * 1024;

export function isChatImageFile(file: File): boolean {
    return CHAT_ATTACHMENT_TYPES.includes(file.type);
}

export function isChatDocumentFile(file: File): boolean {
    if (CHAT_DOCUMENT_TYPES.includes(file.type)) return true;
    const lowerName = file.name.toLowerCase();
    return CHAT_DOCUMENT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
}

export function isImageAttachment(
    mimeType?: string | null,
    fileName?: string | null
): boolean {
    if (mimeType) {
        return mimeType.toLowerCase().startsWith('image/');
    }
    if (!fileName) return true;
    const lower = fileName.toLowerCase();
    return !CHAT_DOCUMENT_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export interface PickedChatAttachments {
    accepted: File[];
    error?: string;
}

/** Lọc ảnh hoặc tệp PDF/TXT/DOCX hợp lệ, giới hạn số lượng và dung lượng */
export function pickChatAttachments(
    files: File[],
    currentCount: number
): PickedChatAttachments {
    const supported = files.filter(
        (file) => isChatImageFile(file) || isChatDocumentFile(file)
    );
    const withinSize = supported.filter(
        (file) => file.size <= MAX_CHAT_ATTACHMENT_SIZE_BYTES
    );
    const slotsLeft = Math.max(0, MAX_CHAT_ATTACHMENTS - currentCount);
    const accepted = withinSize.slice(0, slotsLeft);

    let error: string | undefined;
    if (supported.length < files.length) {
        error =
            'Chỉ chọn được ảnh (PNG, JPEG, WEBP) hoặc tệp (PDF, TXT, DOCX).';
    } else if (withinSize.length < supported.length) {
        error = `Mỗi tệp tối đa ${MAX_CHAT_ATTACHMENT_SIZE_MB}MB.`;
    } else if (accepted.length < withinSize.length) {
        error = `Chỉ đính kèm tối đa ${MAX_CHAT_ATTACHMENTS} tệp.`;
    }
    return { accepted, error };
}
