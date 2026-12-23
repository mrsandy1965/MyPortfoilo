import { FileText } from 'lucide-react';
import Facts from './Facts';
import Folder from './Folder';
import Intro from './Intro';
import Showcase from './Showcase';
import useProjects from '#lib/useProjects';
import usePrefs from '#store/prefs';
import useWindowStore, { frontWindow } from '#store/window';

// What stands on the desktop itself: who, the work, and the facts.
const Home = () => {
    const projects = useProjects();
    const widgets = usePrefs((s) => s.widgets);
    const behind = useWindowStore((s) => frontWindow(s.windows) !== null);
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div className="home" data-behind={behind || undefined}>
            <Intro />
            <Showcase projects={projects} />
            {widgets && <Facts />}
            <ul className="desk-icons" aria-label="On the desktop">
                <li>
                    <button type="button" onClick={() => openWindow('projects', null)}>
                        <Folder image={projects[0]?.image} /><span>Projects</span>
                    </button>
                </li>
                <li>
                    <button type="button" onClick={() => openWindow('resume', null)}>
                        <span className="desk-file" aria-hidden="true"><FileText /></span><span>Résumé.pdf</span>
                    </button>
                </li>
            </ul>
        </div>
    );
};

export default Home;
