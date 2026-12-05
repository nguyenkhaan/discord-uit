import Image from '@tiptap/extension-image';
import type { JSONContent } from '@tiptap/react';

export type CoverPosition = 'top' | 'center' | 'bottom';

export const COVER_POSITION_CLASS: Record<CoverPosition, string> = {
    top: 'object-top',
    center: 'object-center',
    bottom: 'object-bottom',
};

export function coverPositionClass(position: string | null | undefined): string {
    return position === 'top' || position === 'bottom'
        ? COVER_POSITION_CLASS[position]
        : COVER_POSITION_CLASS.center;
}

export function readCoverPosition(content: string | undefined): CoverPosition {
    try {
        const value: unknown = JSON.parse(content ?? '');
        if (typeof value === 'object' && value !== null && 'attrs' in value) {
            const attrs = value.attrs;
            if (typeof attrs === 'object' && attrs !== null && 'coverPosition' in attrs
                && (attrs.coverPosition === 'top' || attrs.coverPosition === 'bottom')) {
                return attrs.coverPosition;
            }
        }
    } catch {
        // Bài cũ hoặc JSON không hợp lệ dùng vị trí giữa.
    }
    return 'center';
}

export function withCoverPosition(content: JSONContent, position: CoverPosition): JSONContent {
    return { ...stripForumImageSources(content), attrs: { coverPosition: position } };
}

export const ForumImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            mediaId: { default: null, parseHTML: (element) => element.getAttribute('data-media-id'),
                renderHTML: (attributes) => attributes.mediaId ? { 'data-media-id': attributes.mediaId } : {} },
        };
    },
});

export function stripForumImageSources(node: JSONContent): JSONContent {
    if (node.type === 'image') {
        return { type: 'image', attrs: { mediaId: node.attrs?.mediaId, alt: node.attrs?.alt ?? '' } };
    }
    return { ...node, content: node.content?.map(stripForumImageSources) };
}
