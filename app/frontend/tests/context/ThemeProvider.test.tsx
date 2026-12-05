import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from '@/context/ThemeProvider';
import { useTheme } from '@/context/useTheme';

function Probe() {
    const { preference, resolvedTheme } = useTheme();
    return (
        <span>
            {preference}/{resolvedTheme}
        </span>
    );
}

it('renders safely without a browser using the system preference and light theme', () => {
    assert.match(
        renderToStaticMarkup(
            <ThemeProvider>
                <Probe />
            </ThemeProvider>
        ),
        /system\/light/
    );
});
