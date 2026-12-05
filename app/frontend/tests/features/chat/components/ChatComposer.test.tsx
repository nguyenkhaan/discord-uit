import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { pickChatAttachments } from '@/features/chat/chat.attachments';
import { ChatComposer } from '@/features/chat/components/ChatComposer';

test('compact composer leaves room for the message input', () => {
    const html = renderToStaticMarkup(
        <ChatComposer compact serverName="Server admin" onSend={() => {}} />
    );
    assert.match(html, /placeholder="Nhắn tin tới Server admin"/);
    assert.match(html, /min-w-0 flex-1 resize-none/);
    assert.match(html, /pt-2 pb-4 px-2/);
    assert.doesNotMatch(html, /bg-surface pt-2/);
    assert.doesNotMatch(html, /sm:inline-flex/);
});

test('standard composer enables PDF/TXT/DOCX attachment input and button', () => {
    const html = renderToStaticMarkup(
        <ChatComposer serverName="Nhóm 7" onSend={() => {}} />
    );
    assert.match(html, /accept="\.pdf,\.txt,\.docx"/);
    assert.match(html, /aria-label="Đính kèm tệp"/);
    assert.doesNotMatch(html, /Chưa hỗ trợ đính kèm tệp/);
});

test('pickChatAttachments accepts PDF, TXT, DOCX and rejects unsupported types', () => {
    const pdf = new File(['%PDF-1.7'], 'slides.pdf', {
        type: 'application/pdf',
    });
    const txt = new File(['notes'], 'notes.txt', { type: 'text/plain' });
    const docx = new File(['PK'], 'report.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const exe = new File(['MZ'], 'app.exe', {
        type: 'application/octet-stream',
    });

    const result = pickChatAttachments([pdf, txt, docx, exe], 0);
    assert.equal(result.accepted.length, 3);
    assert.match(result.error ?? '', /PDF, TXT, DOCX/);
});
