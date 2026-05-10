import { GITHUB_REPO_URL } from '../config/constants';
import { getIconMarkdownImage } from './icon-url';
export function generateReadme(config) {
    const sections = new Map([
        [
            'intro',
            [
                `# Hi, I'm ${config.name} 👋`,
                '',
                config.tagline,
                '',
                `> Generated with [Profile README Studio](${GITHUB_REPO_URL}) · If it helps, give it a ⭐`,
            ].join('\n'),
        ],
        [
            'about',
            config.sections.about
                ? [
                    '## About Me',
                    '',
                    config.about,
                    '',
                    `- 🌍 Location: ${config.location}`,
                    `- 🌐 Website: ${safeLink(config.website)}`,
                    `- 🐙 GitHub: ${safeLink(`https://github.com/${config.username}`)}`,
                ].join('\n')
                : '',
        ],
        [
            'tech',
            config.sections.tech
                ? [
                    '## Tech Stack',
                    '',
                    iconRow(config),
                ].join('\n')
                : '',
        ],
        [
            'contact',
            config.sections.contact
                ? [
                    '## Connect',
                    '',
                    config.socials
                        .filter((item) => item.label.trim() && item.url.trim())
                        .map((item) => `- [${escapeMd(item.label)}](${item.url.trim()})`)
                        .join('\n') || '- Add your social links in the generator',
                ].join('\n')
                : '',
        ],
    ]);
    return config.sectionOrder
        .map((section) => sections.get(section) ?? '')
        .filter((part) => part.trim())
        .join('\n\n');
}
function iconRow(config) {
    if (config.icons.length === 0) {
        return '_Add technologies from the icon picker._';
    }
    return config.icons
        .map((icon) => getIconMarkdownImage(icon))
        .join('\n');
}
function safeLink(url) {
    const cleaned = url.trim();
    return `[${cleaned}](${cleaned})`;
}
function escapeMd(text) {
    return text.replace(/[[\]]/g, '\\$&');
}
