import { useEffect, useState } from 'react';
export function useIconCatalog() {
    const [icons, setIcons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        let alive = true;
        async function load() {
            try {
                const res = await fetch('/icons/tech/index.json');
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                const data = (await res.json());
                if (!alive)
                    return;
                setIcons(data.icons ?? []);
            }
            catch (err) {
                if (!alive)
                    return;
                setError(err instanceof Error ? err.message : 'Failed to load icon catalog');
            }
            finally {
                if (alive)
                    setLoading(false);
            }
        }
        load();
        return () => {
            alive = false;
        };
    }, []);
    return { icons, loading, error };
}
