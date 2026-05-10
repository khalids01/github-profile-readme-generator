import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from './config';
import { generateReadme } from './readme';
describe('generateReadme', () => {
    it('generates deterministic sections and includes adaptive icon URL', () => {
        const output = generateReadme({
            ...DEFAULT_CONFIG,
            name: 'Khalid',
            icons: [{ type: 'catalog', slug: 'typescript', title: 'TypeScript', hex: '3178C6' }],
            socials: [{ label: 'LinkedIn', url: 'https://linkedin.com/in/khalid' }],
        });
        expect(output).toContain('# Hi, I\'m Khalid 👋');
        expect(output).toContain('## Tech Stack');
        expect(output).toContain('https://cdn.simpleicons.org/typescript/3178C6/3178C6');
        expect(output).toContain('- [LinkedIn](https://linkedin.com/in/khalid)');
    });
});
