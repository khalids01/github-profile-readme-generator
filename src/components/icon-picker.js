import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/use-debounce';
import { useCustomIconValidation } from '../hooks/use-custom-icon-validation';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';
export function IconPicker({ catalog, selected, onChange }) {
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const [customTitle, setCustomTitle] = useState('');
    const [customUrl, setCustomUrl] = useState('');
    const debounced = useDebounce(query, 100);
    const customValidation = useCustomIconValidation(customUrl);
    const filtered = useMemo(() => {
        const trimmed = debounced.trim().toLowerCase();
        const source = trimmed
            ? catalog.filter((icon) => icon.title.toLowerCase().includes(trimmed) ||
                icon.slug.toLowerCase().includes(trimmed))
            : catalog;
        return source.slice(0, 120);
    }, [catalog, debounced]);
    function addCatalog(icon) {
        const already = selected.some((item) => item.type === 'catalog' && item.slug === icon.slug);
        if (already)
            return;
        onChange([
            ...selected,
            {
                type: 'catalog',
                slug: icon.slug,
                title: icon.title,
                hex: icon.hex,
            },
        ]);
    }
    function addCustom() {
        if (customValidation.status !== 'valid')
            return;
        const title = customTitle.trim();
        const url = customUrl.trim();
        if (!title || !url)
            return;
        onChange([...selected, { type: 'custom', title, url }]);
        setCustomTitle('');
        setCustomUrl('');
    }
    function remove(index) {
        const next = [...selected];
        next.splice(index, 1);
        onChange(next);
    }
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300", children: "Search Tech Icons" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { className: "pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" }), _jsx(Input, { value: query, onChange: (e) => {
                                    setQuery(e.target.value);
                                    setActiveIndex(0);
                                }, placeholder: "TypeScript, postgres, docker...", className: "pl-9", onKeyDown: (e) => {
                                    if (filtered.length === 0)
                                        return;
                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        setActiveIndex((i) => (i + 1) % filtered.length);
                                    }
                                    if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
                                    }
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const icon = filtered[activeIndex];
                                        if (icon)
                                            addCatalog(icon);
                                    }
                                } })] })] }), _jsxs("div", { className: "max-h-56 space-y-1 overflow-y-auto rounded-xl border border-line bg-panel2/50 p-2", children: [filtered.length === 0 && (_jsx("p", { className: "px-2 py-4 text-sm text-slate-400", children: "No icon matches your search." })), filtered.map((icon, index) => {
                        const isSelected = selected.some((item) => item.type === 'catalog' && item.slug === icon.slug);
                        return (_jsxs("button", { type: "button", onClick: () => addCatalog(icon), className: cn('flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm transition', index === activeIndex ? 'bg-line text-white' : 'text-slate-200 hover:bg-line/70'), children: [_jsxs("span", { className: "truncate", children: [icon.title, " ", _jsxs("span", { className: "text-xs text-slate-400", children: ["(", icon.slug, ")"] })] }), isSelected ? _jsx(Check, { className: "h-4 w-4 text-good" }) : null] }, icon.slug));
                    })] }), _jsxs("div", { className: "rounded-xl border border-line bg-panel2/30 p-3", children: [_jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300", children: "Missing Icon? Use Custom URL" }), _jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [_jsx(Input, { placeholder: "Icon name", value: customTitle, onChange: (e) => setCustomTitle(e.target.value) }), _jsx(Input, { placeholder: "https://...svg", value: customUrl, onChange: (e) => setCustomUrl(e.target.value) })] }), _jsxs("div", { className: "mt-2 flex items-center justify-between gap-2", children: [_jsxs("p", { className: cn('text-xs', customValidation.status === 'error' && 'text-bad', customValidation.status === 'valid' && 'text-good', customValidation.status === 'idle' && 'text-slate-400'), children: [customValidation.status === 'idle' && 'Paste an https image URL to validate.', customValidation.status === 'valid' && 'Looks good. You can add this icon.', customValidation.status === 'error' && customValidation.message] }), _jsx(Button, { size: "sm", onClick: addCustom, disabled: customValidation.status !== 'valid', children: "Add Custom" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("p", { className: "text-xs font-semibold uppercase tracking-wide text-slate-300", children: ["Selected Icons (", selected.length, ")"] }), _jsx("div", { className: "flex flex-wrap gap-2", children: selected.map((icon, index) => (_jsxs(Badge, { children: [_jsx("span", { className: "max-w-[180px] truncate", children: icon.type === 'catalog' ? icon.title : `${icon.title} (custom)` }), _jsx("button", { type: "button", className: "ml-2 rounded p-0.5 hover:bg-black/20", onClick: () => remove(index), "aria-label": `Remove ${icon.title}`, children: _jsx(X, { className: "h-3 w-3" }) })] }, `${icon.type}-${icon.type === 'catalog' ? icon.slug : icon.url}-${index}`))) })] })] }));
}
