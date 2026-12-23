import { useCallback, useEffect, useState } from 'react';
import Desktop from '#components/Desktop';
import PhoneHome from '#components/PhoneHome';
import Spotlight from '#components/Spotlight';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useMedia, { useIsPhone } from '#lib/useMedia';
import useRoute from '#lib/useRoute';
import { MATS } from '#constants';
import { preloadViews } from '#windows';

const App = () => {
    const fetchContent = useContentStore((s) => s.fetchContent);
    const { theme, mat } = usePrefs();
    const systemDark = useMedia('(prefers-color-scheme: dark)');
    const phone = useIsPhone();
    const [searching, setSearching] = useState(false);
    const openSearch = useCallback(() => setSearching(true), []);

    useRoute(phone);

    // The saved content is already on screen; this brings in anything newer.
    useEffect(() => { fetchContent(); preloadViews(); }, [fetchContent]);

    useEffect(() => {
        const dark = theme === 'dark' || (theme === 'system' && systemDark);
        const colors = MATS.find((m) => m.id === mat) ?? MATS[0];
        const root = document.documentElement;
        root.dataset.theme = dark ? 'dark' : 'light';
        root.style.setProperty('--mat', dark ? colors.dark : colors.light);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? colors.dark : colors.light);
    }, [theme, mat, systemDark]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
            e.preventDefault();
            setSearching((open) => !open);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    return (
        <>
            {phone ? <PhoneHome onSearch={openSearch} /> : <Desktop onSearch={openSearch} />}
            {searching && <Spotlight onClose={() => setSearching(false)} />}
        </>
    );
};

export default App;
