import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { CallLobby } from '@/features/call/components/CallLobby';

test('lobby offers server return, labelled devices and join', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <CallLobby
                serverId="123"
                serverName="Nhóm 7"
                userName="An"
                activeCall={null}
                isLoadingActiveCall={false}
                microphone={false}
                camera={false}
                onMicrophoneChange={() => {}}
                onCameraChange={() => {}}
                onJoin={() => {}}
                devices={{ microphone: null, speaker: null, camera: null }}
                onDevicesChange={() => {}}
            />
        </MemoryRouter>
    );
    assert.match(html, /href="\/servers\/123"/);
    assert.match(html, /Quay lại server/);
    assert.match(html, /Camera đang tắt/);
    assert.match(html, /aria-label="Bật microphone" aria-pressed="false"/);
    assert.match(html, /aria-label="Bật camera" aria-pressed="false"/);
    assert.match(html, /Tham gia cuộc gọi/);
    for (const label of ['Microphone', 'Loa', 'Camera'])
        assert.match(
            html,
            new RegExp(`<label[^>]*for="[^"]+"[^>]*>${label}</label>`)
        );
});
