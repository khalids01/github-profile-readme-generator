import { describe, expect, it } from 'vitest';
import { buildIconUrl, normalizeHex, pickDarkHex } from './icon-url';
describe('icon-url', () => {
    it('builds adaptive simple-icons URL', () => {
        const url = buildIconUrl({ slug: 'typescript', lightHex: '3178C6', darkHex: 'FFFFFF' });
        expect(url).toBe('https://cdn.simpleicons.org/typescript/3178C6/FFFFFF');
    });
    it('normalizes hex values', () => {
        expect(normalizeHex('#aabbcc')).toBe('AABBCC');
        expect(normalizeHex('BADHEX')).toBeNull();
    });
    it('returns fallback dark color for low contrast', () => {
        expect(pickDarkHex('111111')).toBe('FFFFFF');
    });
});
