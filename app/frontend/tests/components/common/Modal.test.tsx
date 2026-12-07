import { it } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { handleModalKeyDown, ModalPanel } from '@/components/common/Modal';
it('closes on Escape and exposes an accessible dialog panel', () => {
    let calls = 0;
    handleModalKeyDown({ key: 'Enter' }, () => calls++);
    handleModalKeyDown({ key: 'Escape' }, () => calls++);
    assert.equal(calls, 1);
    const html = renderToStaticMarkup(
        <ModalPanel title="Mời thành viên">Nội dung</ModalPanel>
    );
    assert.match(html, /role="dialog"/);
    assert.match(html, /aria-modal="true"/);
});
