import { describe, expect, it } from 'vitest';
import { parseProfileConfig } from './config';
describe('parseProfileConfig', () => {
    it('keeps valid icons and sanitizes malformed records', () => {
        const parsed = parseProfileConfig({
            name: 'Test',
            icons: [
                { type: 'catalog', slug: 'typescript', title: 'TypeScript' },
                { type: 'custom', title: 'My Icon', url: 'https://example.com/icon.svg' },
                { foo: 'bar' },
            ],
            sections: { about: false },
        });
        expect(parsed.name).toBe('Test');
        expect(parsed.icons).toHaveLength(2);
        expect(parsed.sections.about).toBe(false);
        expect(parsed.sections.tech).toBe(true);
    });
});
