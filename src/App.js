import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowDown, ArrowUp, Copy, Download, Star, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { IconPicker } from './components/icon-picker';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from './components/ui/card';
import { Input } from './components/ui/input';
import { Switch } from './components/ui/switch';
import { Textarea } from './components/ui/textarea';
import { APP_NAME, GITHUB_REPO_URL } from './config/constants';
import { DEFAULT_CONFIG, exportConfig, loadStoredConfig, parseProfileConfig, saveStoredConfig, } from './lib/config';
import { generateReadme } from './lib/readme';
import { cn } from './lib/utils';
import { useIconCatalog } from './hooks/use-icon-catalog';
const SECTION_LABEL = {
    intro: 'Intro',
    about: 'About',
    tech: 'Tech Stack',
    contact: 'Connect',
};
export default function App() {
    const [config, setConfig] = useState(() => loadStoredConfig());
    const [copied, setCopied] = useState(false);
    const [activePreview, setActivePreview] = useState('render');
    const [importError, setImportError] = useState(null);
    const { icons: catalog, loading, error } = useIconCatalog();
    useEffect(() => {
        saveStoredConfig(config);
    }, [config]);
    const output = useMemo(() => generateReadme(config), [config]);
    async function copyMarkdown() {
        await navigator.clipboard.writeText(output);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
    }
    function updateField(key, value) {
        setConfig((prev) => ({ ...prev, [key]: value }));
    }
    function addSocial() {
        setConfig((prev) => ({
            ...prev,
            socials: [...prev.socials, { label: 'Social', url: 'https://' }],
        }));
    }
    function updateSocial(index, key, value) {
        setConfig((prev) => {
            const next = [...prev.socials];
            const current = next[index];
            if (!current)
                return prev;
            next[index] = { ...current, [key]: value };
            return { ...prev, socials: next };
        });
    }
    function removeSocial(index) {
        setConfig((prev) => {
            const next = [...prev.socials];
            next.splice(index, 1);
            return { ...prev, socials: next };
        });
    }
    function moveSection(index, direction) {
        setConfig((prev) => {
            const next = [...prev.sectionOrder];
            const target = direction === 'up' ? index - 1 : index + 1;
            if (target < 0 || target >= next.length)
                return prev;
            const current = next[index];
            const targetValue = next[target];
            if (!current || !targetValue)
                return prev;
            next[index] = targetValue;
            next[target] = current;
            return { ...prev, sectionOrder: next };
        });
    }
    async function importFromJson(file) {
        try {
            const text = await file.text();
            const parsed = parseProfileConfig(JSON.parse(text));
            setConfig(parsed);
            setImportError(null);
        }
        catch {
            setImportError('Invalid config file. Use a JSON exported by this app.');
        }
    }
    return (_jsxs("main", { className: "mx-auto max-w-[1440px] p-4 pb-10 sm:p-6", children: [_jsx("header", { className: "mb-6 rounded-2xl border border-line bg-panel/90 p-4 shadow-card sm:p-6", children: _jsxs("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-fg sm:text-3xl", children: APP_NAME }), _jsx("p", { className: "mt-1 max-w-2xl text-sm text-slate-300 sm:text-base", children: "Build a polished GitHub profile README with adaptive icons that stay readable in both light and dark GitHub themes." }), _jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [_jsx(Badge, { children: "Dark-first UI" }), _jsx(Badge, { children: "3432+ icons" }), _jsx(Badge, { children: "Open-source ready" })] })] }), _jsxs("a", { href: GITHUB_REPO_URL, target: "_blank", rel: "noreferrer", className: "inline-flex items-center gap-2 rounded-xl border border-line bg-panel2 px-4 py-2 text-sm text-slate-200 transition hover:bg-line", children: [_jsx(Star, { className: "h-4 w-4" }), "Visit Repo & Give a Star"] })] }) }), _jsxs("section", { className: "grid gap-5 lg:grid-cols-[1.03fr_1fr]", children: [_jsxs("div", { className: "space-y-5", children: [_jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "Profile Details" }), _jsx(CardDescription, { children: "Core content for your README sections." })] }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsx(Field, { label: "Name", children: _jsx(Input, { "aria-label": "Name", value: config.name, onChange: (e) => updateField('name', e.target.value) }) }), _jsx(Field, { label: "GitHub Username", children: _jsx(Input, { "aria-label": "GitHub Username", value: config.username, onChange: (e) => updateField('username', e.target.value) }) })] }), _jsx(Field, { label: "Tagline", children: _jsx(Input, { "aria-label": "Tagline", value: config.tagline, onChange: (e) => updateField('tagline', e.target.value) }) }), _jsx(Field, { label: "About", children: _jsx(Textarea, { "aria-label": "About", value: config.about, onChange: (e) => updateField('about', e.target.value) }) }), _jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsx(Field, { label: "Location", children: _jsx(Input, { "aria-label": "Location", value: config.location, onChange: (e) => updateField('location', e.target.value) }) }), _jsx(Field, { label: "Website", children: _jsx(Input, { "aria-label": "Website", value: config.website, onChange: (e) => updateField('website', e.target.value) }) })] })] })] }), _jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "Connect Section" }), _jsx(CardDescription, { children: "Add social links shown in the README." })] }), _jsxs(CardContent, { className: "space-y-2", children: [config.socials.map((social, index) => (_jsxs("div", { className: "grid gap-2 sm:grid-cols-[1fr_2fr_auto]", children: [_jsx(Input, { "aria-label": `Social Label ${index + 1}`, value: social.label, onChange: (e) => updateSocial(index, 'label', e.target.value), placeholder: "LinkedIn" }), _jsx(Input, { "aria-label": `Social URL ${index + 1}`, value: social.url, onChange: (e) => updateSocial(index, 'url', e.target.value), placeholder: "https://..." }), _jsx(Button, { variant: "ghost", onClick: () => removeSocial(index), children: "Remove" })] }, `${social.label}-${index}`))), _jsx(Button, { variant: "secondary", onClick: addSocial, children: "Add Social" })] })] }), _jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "Tech Icons" }), _jsxs(CardDescription, { children: [loading && 'Loading icon catalog...', !loading && !error && `${catalog.length.toLocaleString()} icons ready for search.`, error && `Could not load icon index: ${error}`] })] }), _jsx(CardContent, { children: _jsx(IconPicker, { catalog: catalog, selected: config.icons, onChange: (icons) => updateField('icons', icons) }) })] }), _jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "Sections & Export" }), _jsx(CardDescription, { children: "Toggle and reorder sections. Export/import your config JSON." })] }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(ToggleRow, { label: "About Section", checked: config.sections.about, onCheckedChange: (checked) => setConfig((prev) => ({
                                                            ...prev,
                                                            sections: { ...prev.sections, about: checked },
                                                        })) }), _jsx(ToggleRow, { label: "Tech Stack Section", checked: config.sections.tech, onCheckedChange: (checked) => setConfig((prev) => ({
                                                            ...prev,
                                                            sections: { ...prev.sections, tech: checked },
                                                        })) }), _jsx(ToggleRow, { label: "Connect Section", checked: config.sections.contact, onCheckedChange: (checked) => setConfig((prev) => ({
                                                            ...prev,
                                                            sections: { ...prev.sections, contact: checked },
                                                        })) })] }), _jsxs("div", { children: [_jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300", children: "Section Order" }), _jsx("div", { className: "space-y-2", children: config.sectionOrder.map((section, index) => (_jsxs("div", { className: "flex items-center justify-between rounded-xl border border-line bg-panel2/50 px-3 py-2", children: [_jsx("span", { className: "text-sm text-slate-200", children: SECTION_LABEL[section] }), _jsxs("div", { className: "flex gap-1", children: [_jsx(Button, { size: "sm", variant: "ghost", onClick: () => moveSection(index, 'up'), "aria-label": `Move ${section} up`, children: _jsx(ArrowUp, { className: "h-4 w-4" }) }), _jsx(Button, { size: "sm", variant: "ghost", onClick: () => moveSection(index, 'down'), "aria-label": `Move ${section} down`, children: _jsx(ArrowDown, { className: "h-4 w-4" }) })] })] }, section))) })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsxs(Button, { variant: "secondary", onClick: () => exportConfig(config), children: [_jsx(Download, { className: "mr-2 h-4 w-4" }), " Export JSON"] }), _jsxs("label", { className: "inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-panel2 px-4 py-2 text-sm text-slate-200 hover:bg-line", children: [_jsx(Upload, { className: "h-4 w-4" }), " Import JSON", _jsx("input", { type: "file", className: "hidden", accept: "application/json", onChange: (event) => {
                                                                    const file = event.target.files?.[0];
                                                                    if (file)
                                                                        void importFromJson(file);
                                                                } })] }), _jsx(Button, { variant: "ghost", onClick: () => setConfig(DEFAULT_CONFIG), children: "Reset" })] }), importError ? _jsx("p", { className: "text-xs text-bad", children: importError }) : null] })] })] }), _jsx("div", { className: "space-y-5 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]", children: _jsxs(Card, { className: "flex h-full flex-col", children: [_jsxs(CardHeader, { children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx(CardTitle, { children: "README Preview" }), _jsx(CardDescription, { children: "Live output from your current configuration." })] }), _jsxs(Button, { size: "sm", onClick: () => void copyMarkdown(), children: [_jsx(Copy, { className: "mr-2 h-4 w-4" }), " ", copied ? 'Copied' : 'Copy Markdown'] })] }), _jsx("div", { className: "mt-3 grid grid-cols-2 rounded-xl border border-line bg-panel2 p-1", children: ['render', 'raw'].map((mode) => (_jsx("button", { type: "button", onClick: () => setActivePreview(mode), className: cn('rounded-lg px-3 py-1.5 text-sm transition', activePreview === mode
                                                    ? 'bg-accent text-slate-950'
                                                    : 'text-slate-300 hover:bg-line'), children: mode === 'render' ? 'Rendered' : 'Markdown' }, mode))) })] }), _jsx(CardContent, { className: "min-h-0 flex-1", children: activePreview === 'render' ? (_jsx("div", { className: "markdown-preview h-full overflow-auto rounded-xl border border-line bg-[#0d1520] p-4 text-sm leading-relaxed text-slate-100", children: _jsx(ReactMarkdown, { remarkPlugins: [remarkGfm], children: output }) })) : (_jsx(Textarea, { value: output, readOnly: true, className: "h-full min-h-[520px] resize-none font-mono text-xs" })) })] }) })] }), _jsxs("footer", { className: "mt-6 text-center text-sm text-slate-400", children: ["Built for open source contributors. If this helps your profile, support the project on", ' ', _jsx("a", { href: GITHUB_REPO_URL, className: "text-accent hover:underline", target: "_blank", rel: "noreferrer", children: "GitHub" }), "."] })] }));
}
function Field({ label, children, }) {
    return (_jsxs("label", { children: [_jsx("span", { className: "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300", children: label }), children] }));
}
function ToggleRow({ label, checked, onCheckedChange, }) {
    return (_jsxs("div", { className: "flex items-center justify-between rounded-xl border border-line bg-panel2/40 px-3 py-2", children: [_jsx("span", { className: "text-sm text-slate-200", children: label }), _jsx(Switch, { checked: checked, onCheckedChange: onCheckedChange, "aria-label": label })] }));
}
