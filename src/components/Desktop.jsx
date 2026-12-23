import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Dock from './Dock';
import Home from './Home';
import Menu from './Menu';
import MenuBar from './MenuBar';
import Notices from './Notices';
import Taskbar from './Taskbar';
import Window from './Window';
import { missionSlots } from '#lib/mission';
import { WALLPAPERS } from '#lib/systems';
import useDismiss from '#lib/useDismiss';
import useStart from '#lib/useStart';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore, { frontWindow, workArea } from '#store/window';
import { apps } from '#constants';

const Desktop = () => {
    const { system, systems, start } = useStart();
    const { windows, openWindow, closeWindow, minimizeWindow, refit } = useWindowStore();
    const { wallpaper, setWallpaper, widgets, setWidgets } = usePrefs();
    const { overlay, show, hide, toggle } = useUi();
    const [snap, setSnap] = useState(null);
    const [, setSize] = useState(0);
    const [context, setContext] = useState(null); // where the right-click menu is open
    const contextRef = useRef(null);
    const closeContext = useCallback(() => setContext(null), []);
    useDismiss(contextRef, context, closeContext);

    // Maximised windows and Mission Control follow the size of the screen.
    useEffect(() => {
        const measure = () => setSize(window.innerWidth + window.innerHeight / 1e5);
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);
    useLayoutEffect(() => { refit(); }, [system.id, refit]);

    const shown = apps.filter(({ id }) => windows[id]?.open);
    const visible = shown.filter(({ id }) => !windows[id].minimized);
    const mission = overlay === 'mission' && visible.length > 0;
    const slots = mission
        ? missionSlots(visible.map(({ id }) => (windows[id].maximized ? workArea() : windows[id].rect)), workArea())
        : [];

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && useUi.getState().overlay === 'mission') hide();
            if (!e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input, textarea')) return;
            const front = frontWindow(useWindowStore.getState().windows);
            const run = {
                KeyL: () => toggle('launchpad'),
                ArrowUp: () => toggle('mission'),
                KeyW: () => front && closeWindow(front),
                KeyM: () => front && minimizeWindow(front),
            }[e.code];
            if (run) { e.preventDefault(); run(); }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [closeWindow, minimizeWindow, hide, toggle]);

    const openContext = (e) => {
        if (e.target.closest('.window, a')) return;
        e.preventDefault();
        setContext({ left: Math.min(e.clientX, window.innerWidth - 250), top: Math.max(8, Math.min(e.clientY, window.innerHeight - 470)) });
    };

    return (
        <>
            {system.id !== 'windows' && <MenuBar />}
            <main className="desktop" onContextMenu={openContext}>
                <Home />
                {mission && <button type="button" className="mission-shade" onClick={hide} aria-label={`Leave ${system.overview}`} />}
                {snap && <div className="snap" style={{ left: snap.x, top: snap.y, width: snap.w, height: snap.h }} />}
                {shown.map((app) => (
                    <Window key={app.id} app={app} system={system} slot={slots[visible.indexOf(app)]} onSnapPreview={setSnap} />
                ))}
                {context && (
                    <div ref={contextRef} className="context" style={context}>
                        <Menu label="Desktop" onClose={closeContext} items={[
                            { label: 'All apps', run: () => show('launchpad') },
                            { label: 'Open projects', run: () => openWindow('projects', null) },
                            { label: 'Widgets', checked: widgets, run: () => setWidgets(!widgets) },
                            null,
                            ...systems.map(({ id, title }) => ({ label: `Look like ${title}`, checked: id === system.id, run: () => start(id) })),
                            null,
                            ...WALLPAPERS.map(({ id, title }) => ({ label: id === 'auto' ? 'Wallpaper of the system' : title, checked: wallpaper === id, run: () => setWallpaper(id) })),
                        ]} />
                    </div>
                )}
            </main>
            <Notices />
            {system.id === 'windows' ? <Taskbar /> : <Dock />}
        </>
    );
};

export default Desktop;
