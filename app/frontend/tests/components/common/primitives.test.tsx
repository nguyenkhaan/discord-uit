import { it } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { CountBadge } from '@/components/common/CountBadge';
import { Toggle } from '@/components/common/Toggle';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Notice } from '@/components/common/Notice';
import { Progress } from '@/components/common/Progress';
it('renders accessible design primitives', () => {
    const button = render(
        <Button variant="primary" size="lg">
            X
        </Button>
    );
    assert.match(button, /h-10/);
    assert.match(button, /bg-accent/);
    assert.match(
        render(<Button size="icon" aria-label="Đóng" />),
        /aria-label="Đóng"/
    );
    assert.equal(render(<CountBadge count={0} />), '');
    assert.match(render(<CountBadge count={120} />), /99\+/);
    const toggle = render(
        <Toggle checked onCheckedChange={() => {}} label="Bật" />
    );
    assert.match(toggle, /role="switch"/);
    assert.match(toggle, /aria-checked="true"/);
    const avatar = render(<UserAvatar name="Nguyễn Khả An" size={36} online />);
    assert.match(avatar, /--h:/);
    assert.match(avatar, /data-online/);
    assert.match(render(<UserAvatar name="A" size={36} anonymous />), /\?/);
    assert.match(render(<Notice tone="neg">Lỗi</Notice>), /role="alert"/);
    assert.match(render(<Progress value={150} />), /aria-valuenow="100"/);
    const input = render(<Input size="lg" status="error" />);
    assert.match(input, /h-11/);
    assert.match(input, /border-neg/);
});
