import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DeskSide from './DeskSide';
import Dock from './Dock';
import Intro from './Intro';
import Mat from './Mat';
import Menu from './Menu';
import MenuBar from './MenuBar';
import Notices from './Notices';
import Window from './Window';
import { missionSlots } from '#lib/mission';
import useDismiss from '#lib/useDismiss';
import useStations from '#lib/useStations';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore, { frontWindow, fullArea, workArea } from '#store/window';
import { MATS, apps } from '#constants';

const DOCK = 96;

const Desktop = () => {
    const stations = useStations();
    const { windows, openWindow, closeWindow, minimizeWindow } = useWindowStore();
    const { track, resetTrack, mat, setMat, widgets, setWidgets } = usePrefs();
    const { overlay, show, hide, toggle } = useUi();
    const [snap, setSnap] = useState(null);
    const [area, setArea] = useState(workArea);
    const [taken, setTaken] = useState(null); // how far the introduction and the desktop icons reach
    const [context, setContext] = useState(null); // where the right-click menu is open
    const intro = useRef(null);
    const side = useRef(null);
    const contextRef = useRef(null);
    const closeContext = useCallback(() => setContext(null), []);
    useDismiss(contextRef, context, closeContext);

    useEffect(() => {
        const measure = () => {
            setArea(workArea());
            setTaken({ bottom: intro.current.getBoundingClientRect().bottom, left: side.current.getBoundingClientRect().left });
        };
        const observer = new ResizeObserver(measure);
        observer.observe(intro.current);
        observer.observe(side.current);
        window.addEventListener('resize', measure);
        return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
    }, []);

    // The line runs below the introduction and stops short of the icons, and of the Robot lab while it is open.
    const lab = windows.robot;
    const labOpen = lab?.open && !lab.minimized && !lab.maximized && area.w > 1000;
    const trackArea = useMemo(() => {
        if (!taken) return null;
        const right = labOpen ? Math.min(taken.left, area.w - 424) : taken.left;
        const bottom = area.y + area.h - DOCK - 14;
        const w = right - 34 - 30;
        const top = Math.min(taken.bottom + 26, bottom - 170);
        const h = Math.min(bottom - top, w * 0.7); // on a tall screen the line keeps its shape, low on the hills
        return { x: 34, y: bottom - h, w, h };
    }, [area, taken, labOpen]);

    const shown = apps.filter(({ id }) => windows[id]?.open);
    const visible = shown.filter(({ id }) => !windows[id].minimized);
    const mission = overlay === 'mission' && visible.length > 0;
    const slots = mission
        ? missionSlots(visible.map(({ id }) => (windows[id].maximized ? fullArea() : windows[id].rect)), fullArea())
        : [];
    const covered = visible.some(({ id }) => windows[id].maximized) && !mission;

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
        setContext({ left: Math.min(e.clientX, area.w - 250), top: Math.min(e.clientY, area.y + area.h - 330) });
    };

    return (
        <>
            <MenuBar />
            <main className="desktop" onContextMenu={openContext}>
                {trackArea && <Mat area={area} trackArea={trackArea} covered={covered} stations={stations} quiet={visible.length > 0} />}
                <Intro innerRef={intro} />
                <DeskSide innerRef={side} />
                {mission && <button type="button" className="mission-shade" onClick={hide} aria-label="Leave Mission Control" />}
                {snap && <div className="snap" style={{ left: snap.x, top: snap.y, width: snap.w, height: snap.h }} />}
                {shown.map((app) => (
                    <Window key={app.id} app={app} slot={slots[visible.indexOf(app)]} onSnapPreview={setSnap} />
                ))}
                {context && (
                    <div ref={contextRef} className="context" style={context}>
                        <Menu label="Desktop" onClose={closeContext} items={[
                            { label: 'All apps', run: () => show('launchpad') },
                            { label: 'Open projects', run: () => openWindow('projects', null) },
                            null,
                            { label: 'Widgets', checked: widgets, run: () => setWidgets(!widgets) },
                            { label: 'Put the original line back', disabled: track.id === 'original', run: resetTrack },
                            null,
                            ...MATS.map(({ id, title }) => ({ label: title, checked: mat === id, run: () => setMat(id) })),
                        ]} />
                    </div>
                )}
            </main>
            <Notices />
            <Dock />
        </>
    );
};

export default Desktop;
