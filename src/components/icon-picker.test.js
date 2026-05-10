import { jsx as _jsx } from "react/jsx-runtime";
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IconPicker } from './icon-picker';
const catalog = [
    { slug: 'typescript', title: 'TypeScript', file: 'typescript.svg', sourcePath: '/icons/typescript.svg', hex: '3178C6' },
    { slug: 'docker', title: 'Docker', file: 'docker.svg', sourcePath: '/icons/docker.svg', hex: '2496ED' },
];
describe('IconPicker', () => {
    it('filters icons and adds selected item with keyboard enter', () => {
        const onChange = vi.fn();
        render(_jsx(IconPicker, { catalog: catalog, selected: [], onChange: onChange }));
        const input = screen.getByPlaceholderText('TypeScript, postgres, docker...');
        fireEvent.change(input, { target: { value: 'type' } });
        fireEvent.keyDown(input, { key: 'Enter' });
        expect(onChange).toHaveBeenCalled();
        const lastCall = onChange.mock.calls.at(-1)?.[0];
        expect(lastCall?.[0]?.slug).toBe('typescript');
    });
    it('validates custom icon and enables add button on successful load', async () => {
        const onChange = vi.fn();
        class MockImage {
            onload = null;
            onerror = null;
            set src(_value) {
                setTimeout(() => {
                    this.onload?.();
                }, 0);
            }
        }
        vi.stubGlobal('Image', MockImage);
        render(_jsx(IconPicker, { catalog: catalog, selected: [], onChange: onChange }));
        fireEvent.change(screen.getByPlaceholderText('Icon name'), {
            target: { value: 'Ash Framework' },
        });
        fireEvent.change(screen.getByPlaceholderText('https://...svg'), {
            target: { value: 'https://example.com/ash.svg' },
        });
        await screen.findByText('Looks good. You can add this icon.');
        fireEvent.click(screen.getByRole('button', { name: 'Add Custom' }));
        const lastCall = onChange.mock.calls.at(-1)?.[0];
        expect(lastCall?.[0]?.type).toBe('custom');
    });
});
