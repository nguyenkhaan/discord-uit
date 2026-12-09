import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { Logo } from '@/components/Logo';

describe('Logo', () => {
    it('links to the home route and renders responsive branding', () => {
        const markup = renderToStaticMarkup(
            <MemoryRouter>
                <Logo />
            </MemoryRouter>
        );

        assert.match(markup, /href="\/"/);
        assert.match(markup, /alt="UIT Connect"/);
        assert.match(markup, /uit-connect-mark\.svg/);
        assert.match(markup, /class="size-10 object-contain md:size-12"/);
        assert.match(markup, />UIT Connect<\/span>/);
    });
});
