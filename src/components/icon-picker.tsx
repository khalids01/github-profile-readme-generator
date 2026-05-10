import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import type { SelectedIcon, TechIconEntry } from '../types/profile';
import { useDebounce } from '../hooks/use-debounce';
import { useCustomIconValidation } from '../hooks/use-custom-icon-validation';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';

type IconPickerProps = {
  catalog: TechIconEntry[];
  selected: SelectedIcon[];
  onChange: (icons: SelectedIcon[]) => void;
};

export function IconPicker({ catalog, selected, onChange }: IconPickerProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [customTitle, setCustomTitle] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const debounced = useDebounce(query, 100);
  const customValidation = useCustomIconValidation(customUrl);

  const filtered = useMemo(() => {
    const trimmed = debounced.trim().toLowerCase();
    const source = trimmed
      ? catalog.filter(
          (icon) =>
            icon.title.toLowerCase().includes(trimmed) ||
            icon.slug.toLowerCase().includes(trimmed),
        )
      : catalog;

    return source.slice(0, 120);
  }, [catalog, debounced]);

  function addCatalog(icon: TechIconEntry) {
    const already = selected.some((item) => item.type === 'catalog' && item.slug === icon.slug);
    if (already) return;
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
    if (customValidation.status !== 'valid') return;
    const title = customTitle.trim();
    const url = customUrl.trim();
    if (!title || !url) return;

    onChange([...selected, { type: 'custom', title, url }]);
    setCustomTitle('');
    setCustomUrl('');
  }

  function remove(index: number) {
    const next = [...selected];
    next.splice(index, 1);
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300">
          Search Tech Icons
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="TypeScript, postgres, docker..."
            className="pl-9"
            onKeyDown={(e) => {
              if (filtered.length === 0) return;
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
                if (icon) addCatalog(icon);
              }
            }}
          />
        </div>
      </div>

      <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-line bg-panel2/50 p-2">
        {filtered.length === 0 && (
          <p className="px-2 py-4 text-sm text-slate-400">No icon matches your search.</p>
        )}
        {filtered.map((icon, index) => {
          const isSelected = selected.some(
            (item) => item.type === 'catalog' && item.slug === icon.slug,
          );

          return (
            <button
              key={icon.slug}
              type="button"
              onClick={() => addCatalog(icon)}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm transition',
                index === activeIndex ? 'bg-line text-white' : 'text-slate-200 hover:bg-line/70',
              )}
            >
              <span className="truncate">
                {icon.title} <span className="text-xs text-slate-400">({icon.slug})</span>
              </span>
              {isSelected ? <Check className="h-4 w-4 text-good" /> : null}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-line bg-panel2/30 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
          Missing Icon? Use Custom URL
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="Icon name"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
          />
          <Input
            placeholder="https://...svg"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p
            className={cn(
              'text-xs',
              customValidation.status === 'error' && 'text-bad',
              customValidation.status === 'valid' && 'text-good',
              customValidation.status === 'idle' && 'text-slate-400',
            )}
          >
            {customValidation.status === 'idle' && 'Paste an https image URL to validate.'}
            {customValidation.status === 'valid' && 'Looks good. You can add this icon.'}
            {customValidation.status === 'error' && customValidation.message}
          </p>
          <Button size="sm" onClick={addCustom} disabled={customValidation.status !== 'valid'}>
            Add Custom
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
          Selected Icons ({selected.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {selected.map((icon, index) => (
            <Badge key={`${icon.type}-${icon.type === 'catalog' ? icon.slug : icon.url}-${index}`}>
              <span className="max-w-[180px] truncate">
                {icon.type === 'catalog' ? icon.title : `${icon.title} (custom)`}
              </span>
              <button
                type="button"
                className="ml-2 rounded p-0.5 hover:bg-black/20"
                onClick={() => remove(index)}
                aria-label={`Remove ${icon.title}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
