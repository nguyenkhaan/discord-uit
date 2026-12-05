import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    CallParticipantList,
    CallSidePanel,
} from '@/features/call/components/CallSidePanel';

test('shows chat and participant tabs and hides mute action without permission', () => {
    const html = renderToStaticMarkup(
        <CallSidePanel
            participants={[{ id: 'a', name: 'Minh', microphoneOn: true }]}
            canForceMute={false}
            busy={false}
            onForceMute={() => {}}
            chat={<p>Chat server</p>}
        />
    );
    assert.equal((html.match(/role="tab"/g) ?? []).length, 2);
    assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 2);
    assert.match(html, /Người tham gia · 1/);
    assert.match(html, /Chat server/);
    assert.doesNotMatch(html, /Tắt mic/);
});

test('only the permitted call coordinator can mute another participant', () => {
    const participant = [{ id: 'u1', name: 'Minh', microphoneOn: true }];
    const render = (allowed: boolean) =>
        renderToStaticMarkup(
            <CallParticipantList
                participants={participant}
                canForceMute={allowed}
                busy={false}
                onForceMute={() => {}}
            />
        );
    assert.doesNotMatch(render(false), /Tắt mic/);
    const coordinatorHtml = render(true);
    assert.match(coordinatorHtml, /Tắt mic/);
    assert.match(coordinatorHtml, /người điều phối/);
    assert.doesNotMatch(coordinatorHtml, /người khởi tạo/);
});
