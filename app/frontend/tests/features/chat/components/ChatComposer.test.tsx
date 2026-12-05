import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChatComposer } from '@/features/chat/components/ChatComposer';

test('compact composer leaves room for the message input', () => {
    const html = renderToStaticMarkup(
        <ChatComposer compact serverName="Server admin" onSend={() => {}} />
    );
    assert.match(html, /placeholder="Nhắn tin tới Server admin"/);
    assert.match(html, /min-w-0 flex-1 resize-none/);
    assert.match(html, /bg-surface pb-4 pt-2 px-2/);
    assert.doesNotMatch(html, /sm:inline-flex/);
});
