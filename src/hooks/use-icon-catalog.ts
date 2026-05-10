import { useEffect, useState } from 'react';
import type { IconIndex, TechIconEntry } from '../types/profile';

export function useIconCatalog() {
  const [icons, setIcons] = useState<TechIconEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const res = await fetch('/icons/tech/index.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as IconIndex;

        if (!alive) return;
        setIcons(data.icons ?? []);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'Failed to load icon catalog');
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  return { icons, loading, error };
}
