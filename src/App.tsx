import { ArrowDown, ArrowUp, Copy, Download, Star, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { IconPicker } from './components/icon-picker';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './components/ui/card';
import { Input } from './components/ui/input';
import { Switch } from './components/ui/switch';
import { Textarea } from './components/ui/textarea';
import { APP_NAME, GITHUB_REPO_URL } from './config/constants';
import {
  DEFAULT_CONFIG,
  exportConfig,
  loadStoredConfig,
  parseProfileConfig,
  saveStoredConfig,
} from './lib/config';
import { generateReadme } from './lib/readme';
import { cn } from './lib/utils';
import { useIconCatalog } from './hooks/use-icon-catalog';
import type { ProfileConfig, SectionId } from './types/profile';

const SECTION_LABEL: Record<SectionId, string> = {
  intro: 'Intro',
  about: 'About',
  tech: 'Tech Stack',
  contact: 'Connect',
};

export default function App() {
  const [config, setConfig] = useState<ProfileConfig>(() => loadStoredConfig());
  const [copied, setCopied] = useState(false);
  const [activePreview, setActivePreview] = useState<'render' | 'raw'>('render');
  const [importError, setImportError] = useState<string | null>(null);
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

  function updateField<K extends keyof ProfileConfig>(key: K, value: ProfileConfig[K]) {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  function addSocial() {
    setConfig((prev) => ({
      ...prev,
      socials: [...prev.socials, { label: 'Social', url: 'https://' }],
    }));
  }

  function updateSocial(index: number, key: 'label' | 'url', value: string) {
    setConfig((prev) => {
      const next = [...prev.socials];
      const current = next[index];
      if (!current) return prev;
      next[index] = { ...current, [key]: value };
      return { ...prev, socials: next };
    });
  }

  function removeSocial(index: number) {
    setConfig((prev) => {
      const next = [...prev.socials];
      next.splice(index, 1);
      return { ...prev, socials: next };
    });
  }

  function moveSection(index: number, direction: 'up' | 'down') {
    setConfig((prev) => {
      const next = [...prev.sectionOrder];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= next.length) return prev;
      const current = next[index];
      const targetValue = next[target];
      if (!current || !targetValue) return prev;
      next[index] = targetValue;
      next[target] = current;
      return { ...prev, sectionOrder: next };
    });
  }

  async function importFromJson(file: File) {
    try {
      const text = await file.text();
      const parsed = parseProfileConfig(JSON.parse(text));
      setConfig(parsed);
      setImportError(null);
    } catch {
      setImportError('Invalid config file. Use a JSON exported by this app.');
    }
  }

  return (
    <main className="mx-auto max-w-[1440px] p-4 pb-10 sm:p-6">
      <header className="mb-6 rounded-2xl border border-line bg-panel/90 p-4 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{APP_NAME}</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300 sm:text-base">
              Build a polished GitHub profile README with adaptive icons that stay readable in
              both light and dark GitHub themes.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge>Dark-first UI</Badge>
              <Badge>3432+ icons</Badge>
              <Badge>Open-source ready</Badge>
            </div>
          </div>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel2 px-4 py-2 text-sm text-slate-200 transition hover:bg-line"
          >
            <Star className="h-4 w-4" />
            Visit Repo & Give a Star
          </a>
        </div>
      </header>

      <section className="grid gap-5 lg:grid-cols-[1.03fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>Core content for your README sections.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name">
                  <Input
                    aria-label="Name"
                    value={config.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                </Field>
                <Field label="GitHub Username">
                  <Input
                    aria-label="GitHub Username"
                    value={config.username}
                    onChange={(e) => updateField('username', e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Tagline">
                <Input
                  aria-label="Tagline"
                  value={config.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                />
              </Field>
              <Field label="About">
                <Textarea
                  aria-label="About"
                  value={config.about}
                  onChange={(e) => updateField('about', e.target.value)}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Location">
                  <Input
                    aria-label="Location"
                    value={config.location}
                    onChange={(e) => updateField('location', e.target.value)}
                  />
                </Field>
                <Field label="Website">
                  <Input
                    aria-label="Website"
                    value={config.website}
                    onChange={(e) => updateField('website', e.target.value)}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Connect Section</CardTitle>
              <CardDescription>Add social links shown in the README.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {config.socials.map((social, index) => (
                <div key={`${social.label}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <Input
                    aria-label={`Social Label ${index + 1}`}
                    value={social.label}
                    onChange={(e) => updateSocial(index, 'label', e.target.value)}
                    placeholder="LinkedIn"
                  />
                  <Input
                    aria-label={`Social URL ${index + 1}`}
                    value={social.url}
                    onChange={(e) => updateSocial(index, 'url', e.target.value)}
                    placeholder="https://..."
                  />
                  <Button variant="ghost" onClick={() => removeSocial(index)}>
                    Remove
                  </Button>
                </div>
              ))}

              <Button variant="secondary" onClick={addSocial}>Add Social</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tech Icons</CardTitle>
              <CardDescription>
                {loading && 'Loading icon catalog...'}
                {!loading && !error && `${catalog.length.toLocaleString()} icons ready for search.`}
                {error && `Could not load icon index: ${error}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <IconPicker
                catalog={catalog}
                selected={config.icons}
                onChange={(icons) => updateField('icons', icons)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sections & Export</CardTitle>
              <CardDescription>Toggle and reorder sections. Export/import your config JSON.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <ToggleRow
                  label="About Section"
                  checked={config.sections.about}
                  onCheckedChange={(checked) =>
                    setConfig((prev) => ({
                      ...prev,
                      sections: { ...prev.sections, about: checked },
                    }))
                  }
                />
                <ToggleRow
                  label="Tech Stack Section"
                  checked={config.sections.tech}
                  onCheckedChange={(checked) =>
                    setConfig((prev) => ({
                      ...prev,
                      sections: { ...prev.sections, tech: checked },
                    }))
                  }
                />
                <ToggleRow
                  label="Connect Section"
                  checked={config.sections.contact}
                  onCheckedChange={(checked) =>
                    setConfig((prev) => ({
                      ...prev,
                      sections: { ...prev.sections, contact: checked },
                    }))
                  }
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Section Order
                </p>
                <div className="space-y-2">
                  {config.sectionOrder.map((section, index) => (
                    <div
                      key={section}
                      className="flex items-center justify-between rounded-xl border border-line bg-panel2/50 px-3 py-2"
                    >
                      <span className="text-sm text-slate-200">{SECTION_LABEL[section]}</span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => moveSection(index, 'up')}
                          aria-label={`Move ${section} up`}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => moveSection(index, 'down')}
                          aria-label={`Move ${section} down`}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => exportConfig(config)}>
                  <Download className="mr-2 h-4 w-4" /> Export JSON
                </Button>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-panel2 px-4 py-2 text-sm text-slate-200 hover:bg-line">
                  <Upload className="h-4 w-4" /> Import JSON
                  <input
                    type="file"
                    className="hidden"
                    accept="application/json"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void importFromJson(file);
                    }}
                  />
                </label>
                <Button variant="ghost" onClick={() => setConfig(DEFAULT_CONFIG)}>
                  Reset
                </Button>
              </div>
              {importError ? <p className="text-xs text-bad">{importError}</p> : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <Card className="flex h-full flex-col">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>README Preview</CardTitle>
                  <CardDescription>Live output from your current configuration.</CardDescription>
                </div>
                <Button size="sm" onClick={() => void copyMarkdown()}>
                  <Copy className="mr-2 h-4 w-4" /> {copied ? 'Copied' : 'Copy Markdown'}
                </Button>
              </div>

              <div className="mt-3 grid grid-cols-2 rounded-xl border border-line bg-panel2 p-1">
                {(['render', 'raw'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setActivePreview(mode)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-sm transition',
                      activePreview === mode
                        ? 'bg-accent text-slate-950'
                        : 'text-slate-300 hover:bg-line',
                    )}
                  >
                    {mode === 'render' ? 'Rendered' : 'Markdown'}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="min-h-0 flex-1">
              {activePreview === 'render' ? (
                <div className="markdown-preview h-full overflow-auto rounded-xl border border-line bg-[#0d1520] p-4 text-sm leading-relaxed text-slate-100">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
                </div>
              ) : (
                <Textarea
                  value={output}
                  readOnly
                  className="h-full min-h-[520px] resize-none font-mono text-xs"
                />
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="mt-6 text-center text-sm text-slate-400">
        Built for open source contributors. If this helps your profile, support the project on{' '}
        <a href={GITHUB_REPO_URL} className="text-accent hover:underline" target="_blank" rel="noreferrer">
          GitHub
        </a>
        .
      </footer>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300">
        {label}
      </span>
      {children}
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-line bg-panel2/40 px-3 py-2">
      <span className="text-sm text-slate-200">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}
