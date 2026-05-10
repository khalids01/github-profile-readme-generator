import type { SelectedIcon } from '../types/profile';

const GITHUB_LIGHT_BG = '#ffffff';
const GITHUB_DARK_BG = '#0d1117';

export function buildIconUrl(input: {
  slug: string;
  lightHex?: string;
  darkHex?: string;
}) {
  const lightHex = normalizeHex(input.lightHex) ?? '1f2937';
  const darkHex = normalizeHex(input.darkHex) ?? pickDarkHex(lightHex);

  return `https://cdn.simpleicons.org/${encodeURIComponent(input.slug)}/${lightHex}/${darkHex}`;
}

export function getIconMarkdownImage(icon: SelectedIcon) {
  if (icon.type === 'custom') {
    return `<img src="${escapeHtml(icon.url)}" alt="${escapeHtml(icon.title)}" height="32" />`;
  }

  const lightHex = normalizeHex(icon.hex);
  const darkHex = lightHex ? pickDarkHex(lightHex) : undefined;

  const url = buildIconUrl({
    slug: icon.slug,
    lightHex: lightHex ?? undefined,
    darkHex,
  });

  return `<img src="${url}" alt="${escapeHtml(icon.title)}" height="32" />`;
}

export function normalizeHex(hex?: string | null) {
  if (!hex) return null;
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return clean.toUpperCase();
}

export function pickDarkHex(lightHex: string) {
  const normalized = normalizeHex(lightHex) ?? '1F2937';
  const ratio = contrastRatio(`#${normalized}`, GITHUB_DARK_BG);
  if (ratio >= 3.1) return normalized;
  return 'FFFFFF';
}

export function pickLightHex(baseHex?: string) {
  const normalized = normalizeHex(baseHex) ?? '1F2937';
  const ratio = contrastRatio(`#${normalized}`, GITHUB_LIGHT_BG);
  if (ratio >= 2.4) return normalized;
  return '1F2937';
}

function contrastRatio(foreground: string, background: string) {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function hexToRgb(hex: string) {
  const clean = normalizeHex(hex) ?? '000000';
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ] as [number, number, number];
}

function toLinear(channel: number) {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
