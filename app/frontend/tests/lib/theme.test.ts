import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseThemePreference, resolveTheme } from '@/lib/theme';

describe('theme preferences', () => {
    it('accepts valid preferences and defaults unknown values to system', () => {
        for (const value of ['light', 'dark', 'system'] as const)
            assert.equal(parseThemePreference(value), value);
        assert.equal(parseThemePreference(null), 'system');
        assert.equal(parseThemePreference('blue'), 'system');
    });
    it('follows the operating system only for system preference', () => {
        assert.equal(resolveTheme('system', true), 'dark');
        assert.equal(resolveTheme('system', false), 'light');
        assert.equal(resolveTheme('light', true), 'light');
        assert.equal(resolveTheme('dark', false), 'dark');
    });
});
