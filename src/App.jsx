import { useEffect } from 'react';
import { IconLight } from '#components/AppIcon';
import Desktop from '#components/Desktop';
import Launchpad from '#components/Launchpad';
import PhoneHome from '#components/PhoneHome';
import QuickLook from '#components/QuickLook';
import Spotlight from '#components/Spotlight';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import { useIsDark, useIsPhone } from '#lib/useMedia';
import useRoute from '#lib/useRoute';
import { MATS } from '#constants';
import { preloadViews } from '#windows';

const App = () => {
    const fetchContent = useContentStore((s) => s.fetchContent);
    const { theme, mat } = usePrefs();
    const dark = useIsDark(theme);
    const phone = useIsPhone();
    const { overlay, look, hide, toggle } = useUi();

    useRoute(phone);

    // The saved content is already on screen; this brings in anything newer.
    useEffect(() => { fetchContent(); preloadViews(); }, [fetchContent]);

    useEffect(() => {
        const colors = MATS.find((m) => m.id === mat) ?? MATS[0];
        const root = document.documentElement;
        root.dataset.theme = dark ? 'dark' : 'light';
        root.dataset.scene = colors.scene ? colors.id : '';
        root.style.setProperty('--mat', dark ? colors.dark : colors.light);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? colors.dark : colors.light);
    }, [dark, mat]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
            e.preventDefault();
            toggle('search');
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [toggle]);

    return (
        <>
            <IconLight />
            {phone ? <PhoneHome /> : <Desktop />}
            {overlay === 'search' && <Spotlight onClose={hide} />}
            {overlay === 'launchpad' && <Launchpad onClose={hide} />}
            {look && <QuickLook />}
        </>
    );
};

export default App;
