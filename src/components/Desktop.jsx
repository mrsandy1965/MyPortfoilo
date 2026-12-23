import { useEffect, useState } from 'react';
import Dock from './Dock';
import Folder from './Folder';
import Intro from './Intro';
import Mat from './Mat';
import MenuBar from './MenuBar';
import Window from './Window';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useWindowStore, { workArea } from '#store/window';
import { slugify, splitProjectName } from '#lib/text';
import { apps } from '#constants';

const Desktop = ({ onSearch }) => {
    const projects = useContentStore((s) => s.projects);
    const windows = useWindowStore((s) => s.windows);
    const openWindow = useWindowStore((s) => s.openWindow);
    const { customTrack, resetTrack } = usePrefs();
    const [snap, setSnap] = useState(null);
    const [area, setArea] = useState(workArea);

    useEffect(() => {
        const update = () => setArea(workArea());
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const covered = Object.values(windows).some((win) => win.open && !win.minimized && win.maximized);

    return (
        <>
            <MenuBar onSearch={onSearch} />
            <main className="desktop">
                <Mat area={area} covered={covered} />
                <Intro />
                <ul className="desktop-projects" aria-label="Projects">
                    {projects.map((project) => {
                        const { title } = splitProjectName(project.name);
                        return (
                            <li key={project.id}>
                                <button type="button" onClick={() => openWindow('projects', slugify(title))}>
                                    <Folder image={project.imageUrl} />
                                    <span>{title}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <p className="mat-note">
                    {customTrack
                        ? <button type="button" onClick={resetTrack}>Put the original line back</button>
                        : 'Drag on the mat to lay a new line. The robot will follow it.'}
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
