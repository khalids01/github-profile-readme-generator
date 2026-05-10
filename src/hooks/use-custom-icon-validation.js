import { useEffect, useState } from 'react';
export function useCustomIconValidation(url) {
    const [state, setState] = useState({ status: 'idle' });
    useEffect(() => {
        const trimmed = url.trim();
        if (!trimmed) {
            setState({ status: 'idle' });
            return;
        }
        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol !== 'https:') {
                setState({ status: 'error', message: 'Icon URL must start with https.' });
                return;
            }
        }
        catch {
            setState({ status: 'error', message: 'Enter a valid absolute URL.' });
            return;
        }
        let canceled = false;
        const img = new Image();
        img.onload = () => {
            if (!canceled)
                setState({ status: 'valid' });
        };
        img.onerror = () => {
            if (!canceled) {
                setState({
                    status: 'error',
                    message: 'URL could not be loaded as an image.',
                });
            }
        };
        img.src = trimmed;
        return () => {
            canceled = true;
        };
    }, [url]);
    return state;
}
