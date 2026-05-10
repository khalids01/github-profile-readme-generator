import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const args = parseArgs(process.argv.slice(2));

const OUTPUT_DIR = resolve(args.outDir ?? 'public/icons/tech');
const MANIFEST_PATH = resolve(args.manifest ?? 'scripts/tech-icons.json');
const CONCURRENCY = Number(args.concurrency ?? 24);
const RETRIES = Number(args.retries ?? 3);
const LIMIT = args.limit ? Number(args.limit) : null;
const WRITE_INDEX = args['no-index'] !== 'true';
const CLEAN_OUTPUT = args['no-clean'] !== 'true';
const CATALOG_META_URL = 'https://unpkg.com/simple-icons@latest/icons/?meta';
const CATALOG_DATA_URL = 'https://unpkg.com/simple-icons@latest/data/simple-icons.json';
const DOWNLOAD_BASE = 'https://unpkg.com/simple-icons@';

if (!Number.isFinite(CONCURRENCY) || CONCURRENCY < 1) {
  throw new Error('Invalid --concurrency value. Use a positive integer.');
}
if (!Number.isFinite(RETRIES) || RETRIES < 1) {
  throw new Error('Invalid --retries value. Use a positive integer.');
}

const catalog = await fetchCatalog();
const selectedIcons = await selectIcons(catalog.icons, args.mode, MANIFEST_PATH);
const iconsToDownload = LIMIT ? selectedIcons.slice(0, LIMIT) : selectedIcons;

if (iconsToDownload.length === 0) {
  throw new Error('No icons selected to download.');
}

await mkdir(OUTPUT_DIR, { recursive: true });
if (CLEAN_OUTPUT) {
  await clearOutput(OUTPUT_DIR);
}

console.log(`Catalog version: ${catalog.version}`);
console.log(`Mode: ${args.mode ?? 'all'}`);
console.log(`Will download ${iconsToDownload.length} icon(s) to ${OUTPUT_DIR}`);
console.log(`Concurrency: ${CONCURRENCY}, Retries: ${RETRIES}\n`);

const results = await runPool(iconsToDownload, CONCURRENCY, async (icon, index) => {
  const svg = await fetchWithRetry(
    `${DOWNLOAD_BASE}${catalog.version}${icon.path}`,
    RETRIES,
  );

  const filePath = resolve(OUTPUT_DIR, `${icon.slug}.svg`);
  await writeFile(filePath, svg, 'utf8');

  if ((index + 1) % 100 === 0 || index + 1 === iconsToDownload.length) {
    console.log(`Progress: ${index + 1}/${iconsToDownload.length}`);
  }

  return {
    slug: icon.slug,
    title: extractTitle(svg) ?? icon.slug,
    file: `${icon.slug}.svg`,
    sourcePath: icon.path,
    hex: icon.hex,
    lightHex: pickLightHex(icon.hex),
    darkHex: pickDarkHex(icon.hex),
  };
});

const success = results.filter((r) => r.ok).map((r) => r.value);
const failed = results.filter((r) => !r.ok);

if (WRITE_INDEX) {
  const indexFile = resolve(OUTPUT_DIR, 'index.json');
  const payload = {
    source: 'simple-icons',
    version: catalog.version,
    generatedAt: new Date().toISOString(),
    count: success.length,
    icons: success.sort((a, b) => a.title.localeCompare(b.title)),
  };
  await writeFile(indexFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

console.log(`\nDownloaded: ${success.length}`);
console.log(`Failed: ${failed.length}`);

if (failed.length > 0) {
  for (const entry of failed.slice(0, 20)) {
    console.error(`FAIL ${entry.item.slug}: ${entry.error.message}`);
  }
  if (failed.length > 20) {
    console.error(`...and ${failed.length - 20} more failures`);
  }
  process.exitCode = 1;
}

function parseArgs(rawArgs) {
  const out = {};
  for (let i = 0; i < rawArgs.length; i += 1) {
    const current = rawArgs[i];
    if (!current.startsWith('--')) continue;
    const key = current.slice(2);
    const next = rawArgs[i + 1];
    if (!next || next.startsWith('--')) {
      out[key] = 'true';
      continue;
    }
    out[key] = next;
    i += 1;
  }
  return out;
}

async function fetchCatalog() {
  const [metaRes, dataRes] = await Promise.all([
    fetch(CATALOG_META_URL),
    fetch(CATALOG_DATA_URL),
  ]);
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch icon metadata: HTTP ${metaRes.status}`);
  }
  if (!dataRes.ok) {
    throw new Error(`Failed to fetch icon data: HTTP ${dataRes.status}`);
  }

  const meta = await metaRes.json();
  const data = await dataRes.json();
  const hexBySlug = new Map(
    data
      .filter((entry) => typeof entry?.slug === 'string' && typeof entry?.hex === 'string')
      .map((entry) => [entry.slug, entry.hex]),
  );

  const icons = meta.files
    .filter((file) => file.path.startsWith('/icons/') && file.path.endsWith('.svg'))
    .map((file) => {
      const slug = file.path.slice('/icons/'.length, -'.svg'.length);
      return { slug, path: file.path, hex: normalizeHex(hexBySlug.get(slug)) ?? undefined };
    });

  if (!meta.version || icons.length === 0) {
    throw new Error('Simple Icons metadata did not include expected fields.');
  }

  return {
    version: meta.version,
    icons,
  };
}

async function selectIcons(allIcons, mode, manifestPath) {
  if ((mode ?? 'all') === 'all') {
    return allIcons;
  }

  if (mode !== 'manifest') {
    throw new Error(`Unsupported mode "${mode}". Use "all" or "manifest".`);
  }

  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const wantedSlugs = new Set(
    manifest
      .map((entry) => entry.slug)
      .filter((slug) => typeof slug === 'string' && slug.length > 0),
  );

  const matched = allIcons.filter((icon) => wantedSlugs.has(icon.slug));
  const missing = [...wantedSlugs].filter(
    (slug) => !matched.some((icon) => icon.slug === slug),
  );

  if (missing.length > 0) {
    console.warn(`Manifest slugs not found in catalog: ${missing.join(', ')}`);
  }

  return matched;
}

async function clearOutput(dir) {
  const existing = await readdir(dir);
  await Promise.all(
    existing
      .filter((file) => file.endsWith('.svg') || file === 'index.json')
      .map((file) => rm(resolve(dir, file))),
  );
}

async function fetchWithRetry(url, retries) {
  let attempt = 0;
  let lastError = null;

  while (attempt < retries) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt < retries) {
        await sleep(150 * attempt);
      }
    }
  }

  throw lastError ?? new Error(`Unknown fetch failure for ${url}`);
}

function extractTitle(svg) {
  const match = svg.match(/<title>(.*?)<\/title>/i);
  return match?.[1]?.trim() || null;
}

function normalizeHex(hex) {
  if (!hex) return null;
  const clean = String(hex).replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return clean.toUpperCase();
}

function pickLightHex(baseHex) {
  const normalized = normalizeHex(baseHex) ?? '1F2937';
  const ratio = contrastRatio(`#${normalized}`, '#FFFFFF');
  if (ratio >= 2.4) return normalized;
  return '1F2937';
}

function pickDarkHex(baseHex) {
  const normalized = normalizeHex(baseHex) ?? '1F2937';
  const ratio = contrastRatio(`#${normalized}`, '#0D1117');
  if (ratio >= 3.1) return normalized;
  return 'FFFFFF';
}

function contrastRatio(foreground, background) {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hex) {
  const clean = normalizeHex(hex) ?? '000000';
  const channels = [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];

  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function sleep(ms) {
  return new Promise((resolvePromise) => {
    setTimeout(resolvePromise, ms);
  });
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) return;

      const item = items[index];
      try {
        const value = await worker(item, index);
        results[index] = { ok: true, value };
      } catch (error) {
        results[index] = { ok: false, item, error };
      }
    }
  });

  await Promise.all(workers);
  return results;
}
