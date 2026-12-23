import { useEffect, useLayoutEffect } from 'react';
import { IconColors } from '#components/AppIcon';
import Desktop from '#components/Desktop';
import Launchpad from '#components/Launchpad';
import PhoneHome from '#components/PhoneHome';
import QuickLook from '#components/QuickLook';
import Spotlight from '#components/Spotlight';
import StartMenu from '#components/StartMenu';
import Startup from '#components/Startup';
import Wallpaper from '#components/Wallpaper';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import { useIsDark, useIsPhone, useReducedMotion } from '#lib/useMedia';
import useSystem from '#lib/useSystem';
import useRoute from '#lib/useRoute';
import { preloadViews } from '#windows';

// The colour at the top of each wallpaper, for the browser's own bar.
const COLORS = { waves: '#1b2349', ribbons: '#072d6c', contours: '#2f0c2f', bubbles: '#222c60', shapes: '#14312f', hills: '#245e88' };

const App = () => {
    const fetchContent = useContentStore((s) => s.fetchContent);
    const { theme, wallpaper } = usePrefs();
    const dark = useIsDark(theme);
    const phone = useIsPhone();
    const still = useReducedMotion();
    const system = useSystem();
    const scene = wallpaper === 'auto' ? system.scene : wallpaper;
    const { overlay, look, starting, hide, toggle } = useUi();
    const Apps = system.id === 'windows' ? StartMenu : Launchpad;

    useRoute(phone);

    // The saved content is already on screen; this brings in anything newer.
    useEffect(() => { fetchContent(); preloadViews(); }, [fetchContent]);

    // Before the first paint, so the page never shows in the wrong colours or jumps into place.
    useLayoutEffect(() => {
        const root = document.documentElement;
        root.dataset.theme = dark ? 'dark' : 'light';
        root.dataset.system = system.id;
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#15171c' : COLORS[scene]);
    }, [dark, system.id, scene]);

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
            <IconColors />
            <Wallpaper scene={scene} still={still} />
            {phone ? <PhoneHome /> : <Desktop />}
            {overlay === 'search' && <Spotlight onClose={hide} />}
            {overlay === 'launchpad' && <Apps onClose={hide} />}
            {look && <QuickLook />}
            {starting && <Startup id={starting} />}
        </>
    );
};

export default App;
