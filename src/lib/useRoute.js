import { useEffect } from 'react';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';

// Keeps the address in step with the front window, e.g. #/projects/engagecart, so any view can be linked to.
export const parseHash = (hash) => {
    const [id, ...rest] = hash.replace(/^#\/?/, '').split('/');
    if (!apps.some((app) => app.id === id)) return null;
    let param = null;
    try { param = decodeURIComponent(rest.join('/')) || null; } catch { /* a damaged link opens the app itself */ }
    return { id, param };
};

const hashFor = (windows) => {
    const id = frontWindow(windows);
    if (!id) return '';
    const { param } = windows[id];
    return `#/${id}${param ? `/${encodeURIComponent(param)}` : ''}`;
};

const useRoute = (phone) => {
    useEffect(() => {
        const applyHash = () => {
            const route = parseHash(window.location.hash);
            const { openWindow, closeAll } = useWindowStore.getState();
            if (route) openWindow(route.id, route.param);
            else if (phone) closeAll();
        };
        applyHash();
        window.addEventListener('popstate', applyHash);
        return () => window.removeEventListener('popstate', applyHash);
    }, [phone]);

    useEffect(() => useWindowStore.subscribe(({ windows }) => {
        const next = hashFor(windows);
        if (next === window.location.hash) return;
        const url = next || window.location.pathname + window.location.search;
        // On a phone each screen is a step, so the back button closes it.
        if (phone && next) window.history.pushState(null, '', url);
        else window.history.replaceState(null, '', url);
    }), [phone]);
};

export default useRoute;
