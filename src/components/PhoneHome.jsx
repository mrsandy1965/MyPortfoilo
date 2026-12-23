import { Suspense, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Search } from 'lucide-react';
import AppIcon from './AppIcon';
import Intro from './Intro';
import Mat from './Mat';
import useDockApps from '#lib/useDockApps';
import usePrefs from '#store/prefs';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';
import { views } from '#windows';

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

const PhoneHome = ({ onSearch }) => {
    const front = useWindowStore((s) => frontWindow(s.windows));
    const openWindow = useWindowStore((s) => s.openWindow);
    const { customTrack, resetTrack } = usePrefs();
    const dockApps = useDockApps();
    const playground = useRef(null);
    const [area, setArea] = useState(null);

    // The robot gets whatever space is left between the introduction and the apps.
    useEffect(() => {
        const measure = () => {
            const { left, top, width, height } = playground.current.getBoundingClientRect();
            setArea({ x: left, y: top, w: width, h: height });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(playground.current);
        window.addEventListener('resize', measure);
        return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
    }, []);

    const home = [...dockApps, apps.find((app) => app.id === 'settings')];
    const app = apps.find((a) => a.id === front);

    return (
        <>
            <main className="phone" inert={!!app}>
                <Mat area={area} covered={!!app} />
                <Intro />
                <div className="playground" ref={playground}>
                    <p className="mat-note">
                        {customTrack
                            ? <button type="button" onClick={resetTrack}>Put the original line back</button>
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
                </nav>
                <button type="button" className="phone-search" onClick={onSearch}><Search aria-hidden="true" />Search</button>
            </main>
            {app && <Screen key={app.id} app={app} />}
        </>
    );
};

export default PhoneHome;
