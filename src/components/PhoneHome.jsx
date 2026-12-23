import { Suspense, useEffect, useRef } from 'react';
import { ArrowLeft, ChevronLeft, Search, Smartphone } from 'lucide-react';
import AppIcon from './AppIcon';
import Intro from './Intro';
import FeaturedWidget from './widgets/FeaturedWidget';
import NowWidget from './widgets/NowWidget';
import useProjects from '#lib/useProjects';
import useStart from '#lib/useStart';
import useUi from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';
import { views } from '#windows';

// The first screen has room for these; the rest are under "All apps".
const HOME = ['flow', 'racer', 'regression', 'opensource', 'browser', 'terminal', 'settings'];
const DOCK = ['projects', 'about', 'resume', 'contact'];
const pick = (ids) => ids.map((id) => apps.find((app) => app.id === id));
const today = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'long' });

const Screen = ({ app, android }) => {
    const closeAll = useWindowStore((s) => s.closeAll);
    const ref = useRef(null);
    const View = views[app.id];
    useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
    return (
        <section className="screen" ref={ref} tabIndex={-1} aria-label={app.title}>
            <header className="screen-bar">
                <button type="button" onClick={closeAll} aria-label="Home">{android ? <ArrowLeft aria-hidden="true" /> : <><ChevronLeft aria-hidden="true" />Home</>}</button>
                <h2>{app.title}</h2>
            </header>
            <div className="screen-body"><Suspense fallback={null}><View /></Suspense></div>
        </section>
    );
};

const PhoneHome = () => {
    const front = useWindowStore((s) => frontWindow(s.windows));
    const openWindow = useWindowStore((s) => s.openWindow);
    const show = useUi((s) => s.show);
    const projects = useProjects();
    const { system, systems, start } = useStart();
    const android = system.id === 'android';
    const other = systems.find(({ id }) => id !== system.id);
    const app = apps.find((a) => a.id === front);

    const icon = ({ id, title }) => (
        <button key={id} type="button" onClick={() => openWindow(id, null)}><AppIcon id={id} /><span>{title}</span></button>
    );
    const search = <button type="button" className="phone-search" onClick={() => show('search')}><Search aria-hidden="true" />Search</button>;

    return (
        <>
            <main className="phone" inert={!!app}>
                <div className="phone-page">
                    <div className="phone-top">
                        <p>{today.format(new Date())}</p>
                        <button type="button" className="phone-search" onClick={() => start(other.id)}><Smartphone aria-hidden="true" />Look like {other.title}</button>
                    </div>
                    <Intro />
                    <div className="phone-widgets"><NowWidget /><FeaturedWidget projects={projects} /></div>
                    <nav className="phone-apps" aria-label="Apps">
                        {pick(HOME).map(icon)}
                        <button type="button" onClick={() => show('launchpad')}><AppIcon id="launchpad" /><span>All apps</span></button>
                    </nav>
                    {!android && search}
                </div>
                <nav className="phone-dock" aria-label="Main apps">{pick(DOCK).map(icon)}</nav>
                {android && search}
            </main>
            {app && <Screen key={app.id} app={app} android={android} />}
        </>
    );
};

export default PhoneHome;
