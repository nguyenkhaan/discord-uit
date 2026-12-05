import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { ServerDetailHeader } from '@/features/server/components/ServerDetailHeader';

test('shows server name, call link and owner invite action in responsive header', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <ServerDetailHeader
                server={{
                    id: '123',
                    name: 'Nhóm 7',
                    status: 'ACTIVE',
                    myRole: 'OWNER',
                }}
                serverId="123"
                isPanelOpen={false}
                onTogglePanel={() => {}}
                onInvite={() => {}}
            />
        </MemoryRouter>
    );
    assert.match(html, /Nhóm 7/);
    assert.match(html, /href="\/servers\/123\/call"/);
    assert.match(html, /target="_blank"/);
    assert.match(html, /Mời thành viên/);
    assert.match(html, /aria-label="Mở bảng thành viên và thông tin"/);
});
