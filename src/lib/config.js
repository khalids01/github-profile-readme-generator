import { STORAGE_KEY } from '../config/constants';
import { SCHEMA_VERSION } from '../types/profile';
export const DEFAULT_CONFIG = {
    schemaVersion: SCHEMA_VERSION,
    name: 'Your Name',
    tagline: 'Full-Stack Developer | Open Source Enthusiast',
    about: 'I build products that are fast, accessible, and production-ready. I enjoy TypeScript, backend systems, and clean developer experience.',
    location: 'Earth',
    website: 'https://your-site.dev',
    username: 'your-github-username',
    socials: [
        { label: 'LinkedIn', url: 'https://linkedin.com/in/your-handle' },
        { label: 'Twitter', url: 'https://x.com/your-handle' },
    ],
    customBadges: [],
    icons: [],
    sections: {
        about: true,
        tech: true,
        contact: true,
    },
    sectionOrder: ['intro', 'about', 'tech', 'contact'],
};
export function loadStoredConfig() {
    if (typeof window === 'undefined')
        return DEFAULT_CONFIG;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw)
        return DEFAULT_CONFIG;
    try {
        return parseProfileConfig(JSON.parse(raw));
    }
    catch {
        return DEFAULT_CONFIG;
    }
}
export function saveStoredConfig(config) {
    if (typeof window === 'undefined')
        return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
export function parseProfileConfig(value) {
    const data = value;
    const icons = Array.isArray(data?.icons)
        ? data.icons.filter(isSelectedIcon).slice(0, 120)
        : [];
    return {
        ...DEFAULT_CONFIG,
        ...data,
        schemaVersion: SCHEMA_VERSION,
        name: asString(data?.name, DEFAULT_CONFIG.name),
        tagline: asString(data?.tagline, DEFAULT_CONFIG.tagline),
        about: asString(data?.about, DEFAULT_CONFIG.about),
        location: asString(data?.location, DEFAULT_CONFIG.location),
        website: asString(data?.website, DEFAULT_CONFIG.website),
        username: asString(data?.username, DEFAULT_CONFIG.username),
        socials: Array.isArray(data?.socials)
            ? data.socials
                .filter((item) => item && typeof item === 'object')
                .map((item) => ({
                label: asString(item.label, ''),
                url: asString(item.url, ''),
            }))
                .filter((item) => item.label && item.url)
            : DEFAULT_CONFIG.socials,
        customBadges: Array.isArray(data?.customBadges)
            ? data.customBadges
                .filter((item) => item && typeof item === 'object')
                .map((item) => ({
                label: asString(item.label, ''),
                imageUrl: asString(item.imageUrl, ''),
                targetUrl: asString(item.targetUrl, ''),
            }))
                .filter((item) => item.label && item.imageUrl)
            : [],
        icons,
        sections: {
            about: Boolean(data?.sections?.about ?? DEFAULT_CONFIG.sections.about),
            tech: Boolean(data?.sections?.tech ?? DEFAULT_CONFIG.sections.tech),
            contact: Boolean(data?.sections?.contact ?? DEFAULT_CONFIG.sections.contact),
        },
        sectionOrder: normalizeSectionOrder(data?.sectionOrder),
    };
}
export function exportConfig(config) {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
        type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'profile-readme-config.json';
    anchor.click();
    URL.revokeObjectURL(url);
}
function normalizeSectionOrder(value) {
    const defaults = DEFAULT_CONFIG.sectionOrder;
    if (!Array.isArray(value))
        return defaults;
    const order = value.filter((item) => defaults.includes(item));
    for (const section of defaults) {
        if (!order.includes(section))
            order.push(section);
    }
    return order;
}
function isSelectedIcon(value) {
    if (!value || typeof value !== 'object')
        return false;
    const item = value;
    if (item.type === 'custom') {
        return typeof item.title === 'string' && typeof item.url === 'string';
    }
    if (item.type === 'catalog') {
        return typeof item.slug === 'string' && typeof item.title === 'string';
    }
    return false;
}
function asString(value, fallback) {
    return typeof value === 'string' ? value : fallback;
}
