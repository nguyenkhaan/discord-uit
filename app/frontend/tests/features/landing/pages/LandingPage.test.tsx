import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from '@/features/landing/pages/LandingPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
it('renders the landing copy, links, email label and initial FAQ state', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <LandingPage />
        </MemoryRouter>
    );
    assert.match(html, /Học chung, chia sẻ chung, ở cùng một nơi\./);
    assert.match(html, /href="\/login"/);
    assert.match(html, /href="\/register"/);
    assert.match(html, /<label[^>]*for="landing-email"/);
    assert.equal((html.match(/aria-expanded="true"/g) ?? []).length, 1);
    assert.equal((html.match(/aria-expanded="false"/g) ?? []).length, 4);
});
it('prefills the registration email from the landing query', () => {
    const html = renderToStaticMarkup(
        <MemoryRouter initialEntries={['/register?email=test%40example.com']}>
            <RegisterPage />
        </MemoryRouter>
    );
    assert.match(html, /value="test@example.com"/);
});
