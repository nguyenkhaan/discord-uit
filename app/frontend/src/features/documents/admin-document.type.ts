export type AdminDocumentStatus =
    'PROCESSING' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REMOVED';

export type AdminDocumentPreviewKind = 'HTML' | 'DOCX' | 'PDF' | 'PPTX' | 'TXT';

export interface AdminDocument {
    id: string;
    title: string;
    slug: string;
    summary: string;
    collectionSlugs: string[];
    tagSlugs: string[];
    status: AdminDocumentStatus;
    submittedBy: string;
    submittedAt: string;
    fileName: string;
    fileType: AdminDocumentPreviewKind;
    fileSize: string;
    pageCount: number;
    version: number;
    previewKind: AdminDocumentPreviewKind;
    previewHtml: string;
}
