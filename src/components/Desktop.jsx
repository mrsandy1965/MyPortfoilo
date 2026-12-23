import { useEffect, useMemo, useState } from 'react';
import Dock from './Dock';
import Intro from './Intro';
import Mat from './Mat';
import MenuBar from './MenuBar';
import Window from './Window';
import usePrefs from '#store/prefs';
import useWindowStore, { workArea } from '#store/window';
import useStations from '#lib/useStations';
import { apps } from '#constants';

const Desktop = ({ onSearch }) => {
    const stations = useStations();
    const windows = useWindowStore((s) => s.windows);
    const openWindow = useWindowStore((s) => s.openWindow);
    const { track, resetTrack } = usePrefs();
    const [snap, setSnap] = useState(null);
    const [area, setArea] = useState(workArea);

    useEffect(() => {
        const update = () => setArea(workArea());
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    // The practice lines stay clear of the Robot lab, so tuning and driving can be watched together.
    const lab = windows.robot;
    const labWidth = lab?.open && !lab.minimized && !lab.maximized && area.w > 1000 ? 412 : 0;
    const trackArea = useMemo(() => ({ ...area, w: area.w - labWidth }), [area, labWidth]);
    const busy = Object.values(windows).some((win) => win.open && !win.minimized);
    const covered = Object.values(windows).some((win) => win.open && !win.minimized && win.maximized);

    return (
        <>
            <MenuBar onSearch={onSearch} />
            <main className="desktop">
                <Mat area={area} trackArea={trackArea} covered={covered} stations={stations} quiet={busy} />
                <Intro />
                <p className="mat-note">
                    {track.id !== 'original' && !busy
                        ? <button type="button" onClick={resetTrack}>Put the original line back</button>
                        : <>Draw a line on the mat and the robot will follow it. <button type="button" onClick={() => openWindow('robot')}>Tune how it drives</button></>}
                </p>
                {snap && <div className="snap" style={{ left: snap.x, top: snap.y, width: snap.w, height: snap.h }} />}
                {apps.filter((app) => windows[app.id]?.open).map((app) => (
                    <Window key={app.id} app={app} onSnapPreview={setSnap} />
                ))}
            </main>
            <Dock />
        </>
    );
};

export default Desktop;
