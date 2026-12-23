import { Suspense, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import AppIcon from './AppIcon';
import Intro from './Intro';
import Mat from './Mat';
import useStations from '#lib/useStations';
import { useRun } from '#lib/live';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';
import { views } from '#windows';

// The first screen has room for these; the rest are under "All apps".
const HOME = ['projects', 'about', 'resume', 'contact', 'robot', 'flow', 'racer'];

const Screen = ({ app }) => {
    const closeAll = useWindowStore((s) => s.closeAll);
    const ref = useRef(null);
    const View = views[app.id];
    useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
    return (
        <section className="screen" ref={ref} tabIndex={-1} aria-label={app.title}>
            <header className="screen-bar">
                <button type="button" onClick={closeAll}><ChevronLeft aria-hidden="true" />Home</button>
                <h2>{app.title}</h2>
            </header>
            <div className="screen-body"><Suspense fallback={null}><View /></Suspense></div>
        </section>
    );
};

const LabSheet = ({ top }) => {
    const closeAll = useWindowStore((s) => s.closeAll);
    const ref = useRef(null);
    useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
    const View = views.robot;
    return (
        <section className="sheet" ref={ref} tabIndex={-1} aria-label="Robot lab" style={{ top }}>
            <header><h2>Robot lab</h2><button type="button" onClick={closeAll} aria-label="Close Robot lab"><X aria-hidden="true" /></button></header>
            <div className="sheet-body"><Suspense fallback={null}><View /></Suspense></div>
        </section>
    );
};

const PhoneHome = () => {
    const front = useWindowStore((s) => frontWindow(s.windows));
    const openWindow = useWindowStore((s) => s.openWindow);
    const { track, resetTrack } = usePrefs();
    const stations = useStations();
    const passing = useRun((s) => stations[s.station]);
    const show = useUi((s) => s.show);
    const playground = useRef(null);
    const [area, setArea] = useState(null);

    // The robot gets whatever space is left between the introduction and the apps.
    useEffect(() => {
        const measure = () => {
            const { left, top, width, height } = playground.current.getBoundingClientRect();
            setArea({ x: left, y: top + 16, w: width, h: height - 22 }); // room for the robot's wheels
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(playground.current);
        window.addEventListener('resize', measure);
        return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
    }, []);

    const home = HOME.map((id) => apps.find((app) => app.id === id));
    const app = apps.find((a) => a.id === front);
    const lab = front === 'robot'; // shares the screen with the mat, so the robot stays in view
    const screen = lab ? null : app;

    return (
        <>
            <main className="phone" inert={!!screen}>
                <Mat area={area} covered={!!screen} stations={stations} />
                <Intro />
                <div className="playground" ref={playground}>
                    <p className="mat-note">
                        {track.id !== 'original' && <button type="button" onClick={resetTrack}>Original line</button>}
                        {passing
                            ? <button type="button" className="passing" onClick={() => openWindow(...passing.open)}>{passing.title}<ChevronRight aria-hidden="true" /></button>
                            : 'Draw a line and the robot will follow it.'}
                    </p>
                </div>
                <nav className="phone-apps" aria-label="Apps">
                    {home.map(({ id, title }) => (
                        <button key={id} type="button" onClick={() => openWindow(id, null)}>
                            <AppIcon id={id} />
                            <span>{title}</span>
                        </button>
                    ))}
                    <button type="button" onClick={() => show('launchpad')}><AppIcon id="launchpad" /><span>All apps</span></button>
                </nav>
                <button type="button" className="phone-search" onClick={() => show('search')}><Search aria-hidden="true" />Search</button>
            </main>
            {lab && <LabSheet top={area ? area.y + area.h + 40 : 0} />}
            {screen && <Screen key={screen.id} app={screen} />}
        </>
    );
};

export default PhoneHome;
