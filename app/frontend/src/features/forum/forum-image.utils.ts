import Image from '@tiptap/extension-image';
import type { JSONContent } from '@tiptap/react';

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
